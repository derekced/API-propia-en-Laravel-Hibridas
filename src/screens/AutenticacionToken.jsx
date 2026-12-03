import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Encabezado from '../components/Encabezado';
import InputTexto from '../components/InputTexto';
import { consultarPerfilProtegido, iniciarSesionAPI } from '../servicios/autenticacionAPI';

const TOKEN_INVALIDO_DEMO = 'token-invalido-de-prueba';

function describirError(error, operacion) {
  if (error?.status === 401 && operacion === 'protegido') {
    return 'Acceso denegado: el servidor respondió HTTP 401. El token no es válido o expiró.';
  }
  if (operacion === 'login' && (error?.status === 400 || error?.status === 401)) {
    return 'Credenciales incorrectas. Revisa el usuario y la contraseña de prueba.';
  }

  const detalle = error instanceof Error ? error.message : 'Error desconocido.';
  return `No se pudo completar la solicitud. ${detalle}`;
}

export default function AutenticacionToken({ alVolver, alCerrarSesion }) {
  const [usuario, setUsuario] = useState('emilys');
  const [clave, setClave] = useState('emilyspass');
  const [token, setToken] = useState('');
  const [perfil, setPerfil] = useState(null);
  const [estado, setEstado] = useState(null);
  const [accion, setAccion] = useState('');

  const iniciarSesion = async () => {
    if (!usuario.trim() || !clave) {
      setEstado({ tipo: 'error', texto: 'Ingresa el usuario y la contraseña.' });
      return;
    }

    setAccion('login');
    setEstado(null);
    setToken('');
    setPerfil(null);
    try {
      const tokenRecibido = await iniciarSesionAPI(usuario.trim(), clave);
      setToken(tokenRecibido);
      setEstado({
        tipo: 'exito',
        texto: 'Autenticación correcta. El token está guardado temporalmente y oculto.',
      });
    } catch (error) {
      setEstado({ tipo: 'error', texto: describirError(error, 'login') });
    } finally {
      setAccion('');
    }
  };

  const consultarRecursoProtegido = async (tokenAConsultar = token, esPrueba = false) => {
    setAccion(esPrueba ? 'denegado' : 'protegido');
    setEstado(null);
    setPerfil(null);

    try {
      const datos = await consultarPerfilProtegido(tokenAConsultar);
      if (esPrueba) {
        setEstado({
          tipo: 'error',
          texto: 'El servidor aceptó el token inválido de prueba; revisa la respuesta de la API.',
        });
      } else {
        setPerfil(datos);
        setEstado({
          tipo: 'exito',
          texto: 'Acceso autorizado al recurso protegido.',
        });
      }
    } catch (error) {
      setEstado({
        tipo: 'error',
        texto: describirError(error, 'protegido'),
      });
      if (!esPrueba && error?.status === 401) {
        setToken('');
        setPerfil(null);
      }
    } finally {
      setAccion('');
    }
  };

  const cerrarSesionPrueba = () => {
    setToken('');
    setClave('');
    setPerfil(null);
    setEstado({ tipo: 'neutral', texto: 'Sesión de prueba cerrada y token eliminado.' });
  };

  const ocupado = Boolean(accion);

  return (
    <SafeAreaView
      edges={{ top: 'maximum', left: 'additive', right: 'additive' }}
      style={styles.pantalla}
    >
      <Encabezado
        titulo="Autenticación con token"
        subtitulo="Inicio de sesión y recurso protegido"
        compacto
        alCerrarSesion={alCerrarSesion}
      />

      <ScrollView
        style={styles.lista}
        contentContainerStyle={styles.contenido}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          style={styles.botonVolver}
          onPress={alVolver}
          accessibilityRole="button"
          accessibilityLabel="Volver a publicaciones API"
        >
          <Text style={styles.textoVolver}>‹  Volver a publicaciones API</Text>
        </Pressable>

        <View style={styles.tarjeta}>
          <Text style={styles.titulo}>Credenciales de laboratorio</Text>
          <Text style={styles.descripcion}>
            API DummyJSON. Usuario de prueba precargado; la contraseña permanece oculta. Cambia
            cualquiera de los campos para comprobar credenciales rechazadas.
          </Text>
          <Text style={styles.etiqueta}>Usuario</Text>
          <InputTexto
            placeholder="Usuario"
            valor={usuario}
            alCambiar={setUsuario}
            etiquetaAccesible="Usuario de prueba"
            estilo={styles.input}
          />
          <Text style={styles.etiqueta}>Contraseña</Text>
          <InputTexto
            placeholder="Contraseña"
            valor={clave}
            alCambiar={setClave}
            esPassword
            etiquetaAccesible="Contraseña de prueba"
            estilo={styles.input}
          />
          <Boton
            texto={accion === 'login' ? 'Autenticando...' : 'Iniciar sesión y obtener token'}
            onPress={iniciarSesion}
            disabled={ocupado}
          />
        </View>

        {accion ? (
          <View style={styles.cargando} accessibilityLiveRegion="polite">
            <ActivityIndicator color="#933F57" accessibilityLabel="Procesando solicitud" />
            <Text style={styles.textoCargando}>Procesando solicitud segura...</Text>
          </View>
        ) : null}

        {estado ? (
          <View
            style={[
              styles.mensaje,
              estado.tipo === 'exito' && styles.mensajeExito,
              estado.tipo === 'error' && styles.mensajeError,
            ]}
            accessibilityLiveRegion="polite"
          >
            <Text
              style={[
                styles.textoMensaje,
                estado.tipo === 'exito' && styles.textoExito,
                estado.tipo === 'error' && styles.textoError,
              ]}
              accessibilityRole={estado.tipo === 'error' ? 'alert' : undefined}
            >
              {estado.texto}
            </Text>
          </View>
        ) : null}

        {token ? (
          <View style={styles.tarjeta}>
            <Text style={styles.titulo}>Sesión activa</Text>
            <Text style={styles.descripcion}>
              Token de acceso guardado en memoria. Su valor completo nunca se muestra.
            </Text>
            <Boton
              texto={
                accion === 'protegido' ? 'Consultando...' : 'Consultar recurso protegido'
              }
              onPress={() => consultarRecursoProtegido()}
              disabled={ocupado}
            />
            <Boton
              texto={
                accion === 'denegado'
                  ? 'Probando token inválido...'
                  : 'Probar acceso denegado (HTTP 401)'
              }
              onPress={() => consultarRecursoProtegido(TOKEN_INVALIDO_DEMO, true)}
              disabled={ocupado}
              secundario
            />
            <Boton
              texto="Cerrar sesión de prueba"
              onPress={cerrarSesionPrueba}
              disabled={ocupado}
              secundario
            />
          </View>
        ) : (
          <Boton
            texto={
              accion === 'denegado'
                ? 'Probando token inválido...'
                : 'Probar acceso denegado (HTTP 401)'
            }
            onPress={() => consultarRecursoProtegido(TOKEN_INVALIDO_DEMO, true)}
            disabled={ocupado}
            secundario
          />
        )}

        {perfil ? (
          <View style={[styles.tarjeta, styles.tarjetaPerfil]}>
            <Text style={styles.titulo}>Recurso protegido autorizado</Text>
            <Text style={styles.perfilTexto}>
              {perfil.firstName} {perfil.lastName}
            </Text>
            <Text style={styles.descripcion}>Usuario: {perfil.username}</Text>
            <Text style={styles.descripcion}>Correo: {perfil.email}</Text>
          </View>
        ) : null}

        <View style={styles.tarjetaFlujo}>
          <Text style={styles.titulo}>Flujo de autenticación</Text>
          <Text style={styles.descripcion}>
            1. La app envía usuario y contraseña al endpoint de autenticación.
          </Text>
          <Text style={styles.descripcion}>
            2. Recibe el token y lo conserva solo en memoria, sin registrarlo ni mostrarlo.
          </Text>
          <Text style={styles.descripcion}>
            3. Solicita /auth/me enviando Authorization: Bearer &lt;token&gt;.
          </Text>
          <Text style={styles.descripcion}>
            4. El servidor permite el acceso o responde HTTP 401 si el token no es válido.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Boton({ texto, onPress, disabled, secundario = false }) {
  return (
    <Pressable
      style={[
        styles.boton,
        secundario && styles.botonSecundario,
        disabled && styles.botonDeshabilitado,
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={texto}
      accessibilityState={{ disabled }}
    >
      <Text style={[styles.textoBoton, secundario && styles.textoBotonSecundario]}>{texto}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    paddingTop: 48,
    backgroundColor: '#FFF9F1',
  },
  lista: {
    flex: 1,
  },
  contenido: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
    gap: 14,
  },
  botonVolver: {
    alignSelf: 'flex-start',
    minHeight: 40,
    justifyContent: 'center',
  },
  textoVolver: {
    fontSize: 14,
    fontWeight: '600',
    color: '#933F57',
  },
  tarjeta: {
    padding: 16,
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E8D9D3',
    backgroundColor: '#FFFFFF',
  },
  titulo: {
    fontSize: 16,
    fontWeight: '700',
    color: '#38271F',
  },
  descripcion: {
    fontSize: 13,
    lineHeight: 20,
    color: '#7C6B60',
  },
  etiqueta: {
    marginBottom: -6,
    fontSize: 13,
    fontWeight: '600',
    color: '#38271F',
  },
  input: {
    marginBottom: 0,
  },
  boton: {
    minHeight: 48,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#933F57',
  },
  botonSecundario: {
    borderWidth: 1,
    borderColor: '#933F57',
    backgroundColor: '#FFF9F1',
  },
  botonDeshabilitado: {
    opacity: 0.6,
  },
  textoBoton: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    color: '#FFFFFF',
  },
  textoBotonSecundario: {
    color: '#933F57',
  },
  cargando: {
    minHeight: 56,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  textoCargando: {
    fontSize: 13,
    color: '#7C6B60',
  },
  mensaje: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#F7F0E8',
  },
  mensajeExito: {
    backgroundColor: '#E7F4EA',
  },
  mensajeError: {
    backgroundColor: '#FCE9E7',
  },
  textoMensaje: {
    fontSize: 13,
    lineHeight: 20,
    color: '#5D4D43',
  },
  textoExito: {
    color: '#246B3A',
  },
  textoError: {
    color: '#9B2C24',
  },
  tarjetaPerfil: {
    backgroundColor: '#F7F0E8',
  },
  perfilTexto: {
    fontSize: 15,
    fontWeight: '700',
    color: '#38271F',
  },
  tarjetaFlujo: {
    padding: 16,
    gap: 8,
    borderRadius: 14,
    backgroundColor: '#F7F0E8',
  },
});
