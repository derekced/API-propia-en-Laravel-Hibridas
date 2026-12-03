const URL_API = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

export async function obtenerSolicitudes() {
  const url = `${URL_API.replace(/\/+$/, '')}/solicitudes`;
  const respuesta = await fetch(url);

  if (!respuesta.ok) {
    throw new Error(`El servidor respondió con el código ${respuesta.status}.`);
  }

  const datos = await respuesta.json();
  const formatoValido =
    Array.isArray(datos) &&
    datos.every(
      (solicitud) =>
        solicitud !== null &&
        (typeof solicitud.id === 'number' || typeof solicitud.id === 'string') &&
        typeof solicitud.asunto === 'string' &&
        typeof solicitud.estado === 'string'
    );

  if (!formatoValido) {
    throw new Error('La respuesta de solicitudes no tiene el formato esperado.');
  }

  return datos;
}
