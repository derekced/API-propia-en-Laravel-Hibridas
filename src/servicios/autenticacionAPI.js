const URL_AUTENTICACION = 'https://dummyjson.com/auth';

class ErrorAutenticacionAPI extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.name = 'ErrorAutenticacionAPI';
    this.status = status;
  }
}

async function leerRespuesta(respuesta) {
  try {
    return await respuesta.json();
  } catch {
    if (!respuesta.ok) {
      return null;
    }
    throw new Error('El servidor devolvió una respuesta inválida.');
  }
}

export async function iniciarSesionAPI(usuario, clave) {
  const respuesta = await fetch(`${URL_AUTENTICACION}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: usuario, password: clave }),
  });
  const datos = await leerRespuesta(respuesta);

  if (!respuesta.ok) {
    throw new ErrorAutenticacionAPI(
      respuesta.status,
      datos?.message || 'No se pudo iniciar sesión.'
    );
  }
  if (
    !datos ||
    typeof datos !== 'object' ||
    Array.isArray(datos) ||
    typeof datos.accessToken !== 'string' ||
    datos.accessToken.length === 0
  ) {
    throw new Error('La respuesta no contiene un token de acceso válido.');
  }

  return datos.accessToken;
}

export async function consultarPerfilProtegido(token) {
  const respuesta = await fetch(`${URL_AUTENTICACION}/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const datos = await leerRespuesta(respuesta);

  if (!respuesta.ok) {
    throw new ErrorAutenticacionAPI(
      respuesta.status,
      datos?.message || 'No se pudo acceder al recurso protegido.'
    );
  }
  if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
    throw new Error('La respuesta del recurso protegido no tiene el formato esperado.');
  }

  return datos;
}
