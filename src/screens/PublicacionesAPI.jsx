import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Encabezado from '../components/Encabezado';
import AutenticacionToken from './AutenticacionToken';
import SolicitudesAPI from './SolicitudesAPI';

const URL_PUBLICACIONES = 'https://jsonplaceholder.typicode.com/posts?_limit=5';
const TEXTOS_EN_ESPANOL = {
  1: {
    title: 'Una respuesta clara y completa',
    body: 'Presentar la información de forma ordenada ayuda a entender cada idea y consultar sus detalles.',
  },
  2: {
    title: 'Cada situación tiene su contexto',
    body: 'Las circunstancias cambian con el tiempo. Revisar la información disponible ayuda a comprender mejor cada caso.',
  },
  3: {
    title: 'Resolver dificultades requiere práctica',
    body: 'Algunas situaciones exigen paciencia y esfuerzo. Analizar las opciones permite elegir el siguiente paso.',
  },
  4: {
    title: 'Conviene revisar la información',
    body: 'Volver a comprobar los datos puede evitar confusiones y ayudar a tomar decisiones con más seguridad.',
  },
  5: {
    title: 'Avanzar paso a paso',
    body: 'Organizar las ideas facilita encontrar una solución cuando algo parece complicado.',
  },
};

async function obtenerPublicaciones() {
  const respuesta = await fetch(URL_PUBLICACIONES);
  if (!respuesta.ok) {
    throw new Error(`El servidor respondió con el código ${respuesta.status}.`);
  }

  const datos = await respuesta.json();
  if (!Array.isArray(datos)) {
    throw new Error('La respuesta de la API no tiene el formato esperado.');
  }

  return datos.slice(0, 5);
}

function describirError(error) {
  const detalle = error instanceof Error ? error.message : 'Error desconocido.';
  return `No se pudo consultar la API. ${detalle}`;
}

/** @param {{ alCerrarSesion?: () => void }} props */
export default function PublicacionesAPI({ alCerrarSesion }) {
  const [publicaciones, setPublicaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [vistaActual, setVistaActual] = useState('publicaciones');
  const solicitudActual = useRef(0);

  const consultarPublicaciones = useCallback(async () => {
    const idSolicitud = solicitudActual.current + 1;
    solicitudActual.current = idSolicitud;

    try {
      const datos = await obtenerPublicaciones();
      if (solicitudActual.current === idSolicitud) {
        setPublicaciones(datos);
      }
    } catch (errorConsulta) {
      if (solicitudActual.current === idSolicitud) {
        setPublicaciones([]);
        setError(describirError(errorConsulta));
      }
    } finally {
      if (solicitudActual.current === idSolicitud) {
        setCargando(false);
      }
    }
  }, []);

  useEffect(() => {
    let activa = true;
    obtenerPublicaciones()
      .then((datos) => {
        if (activa) {
          setPublicaciones(datos);
        }
      })
      .catch((errorConsulta) => {
        if (activa) {
          setError(describirError(errorConsulta));
        }
      })
      .finally(() => {
        if (activa) {
          setCargando(false);
        }
      });

    return () => {
      activa = false;
      solicitudActual.current += 1;
    };
  }, []);

  const simularErrorDeConexion = () => {
    solicitudActual.current += 1;
    setPublicaciones([]);
    setCargando(false);
    setError('Simulación: no hay conexión a internet. La consulta no pudo completarse.');
  };

  const reintentarConsulta = () => {
    setCargando(true);
    setError('');
    consultarPublicaciones();
  };

  if (vistaActual === 'autenticacion') {
    return (
      <AutenticacionToken
        alVolver={() => setVistaActual('publicaciones')}
        alCerrarSesion={alCerrarSesion}
      />
    );
  }

  if (vistaActual === 'solicitudes') {
    return (
      <SolicitudesAPI
        alVolver={() => setVistaActual('publicaciones')}
        alCerrarSesion={alCerrarSesion}
      />
    );
  }

  return (
    <SafeAreaView
      edges={{ top: 'maximum', left: 'additive', right: 'additive' }}
      style={styles.pantalla}
    >
      <Encabezado
        titulo="Publicaciones API"
        subtitulo="Consulta información desde un servicio externo"
        compacto
        alCerrarSesion={alCerrarSesion}
      />

      <ScrollView
        style={styles.lista}
        contentContainerStyle={styles.contenido}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.introduccion}>
          <Text style={styles.tituloSeccion}>Publicaciones recientes</Text>
          <Text style={styles.descripcion}>
            Ejemplos de JSONPlaceholder presentados en español. Se muestran hasta cinco registros.
          </Text>
        </View>

        <Pressable
          style={styles.botonAutenticacion}
          onPress={() => setVistaActual('solicitudes')}
          accessibilityRole="button"
          accessibilityLabel="Abrir solicitudes de la API Laravel"
        >
          <Text style={styles.textoBotonAutenticacion}>Consultar solicitudes de Laravel</Text>
          <Text style={styles.descripcionAutenticacion}>
            Carga y muestra los registros del endpoint local /api/solicitudes.
          </Text>
        </Pressable>

        <Pressable
          style={styles.botonAutenticacion}
          onPress={() => setVistaActual('autenticacion')}
          accessibilityRole="button"
          accessibilityLabel="Abrir práctica de autenticación con token"
        >
          <Text style={styles.textoBotonAutenticacion}>Practicar autenticación con token</Text>
          <Text style={styles.descripcionAutenticacion}>
            Inicia sesión, accede a un recurso protegido y prueba un rechazo HTTP 401.
          </Text>
        </Pressable>

        {cargando ? (
          <View style={styles.estado} accessibilityLiveRegion="polite">
            <ActivityIndicator color="#933F57" accessibilityLabel="Cargando publicaciones" />
            <Text style={styles.textoEstado}>Consultando publicaciones...</Text>
          </View>
        ) : null}

        {!cargando && error ? (
          <View style={[styles.estado, styles.estadoError]} accessibilityLiveRegion="polite">
            <Text style={styles.tituloError} accessibilityRole="alert">
              No se pudieron cargar las publicaciones
            </Text>
            <Text style={styles.textoError}>{error}</Text>
          </View>
        ) : null}

        {!cargando && !error ? (
          <View style={styles.publicaciones} accessibilityLiveRegion="polite">
            <Text style={styles.total}>Registros cargados: {publicaciones.length}</Text>
            {publicaciones.length > 0 ? (
              publicaciones.map((publicacion) => {
                const texto =
                  TEXTOS_EN_ESPANOL[publicacion.id] || {
                    title: `Publicación ${publicacion.id}`,
                    body: 'Registro de ejemplo recibido desde la API.',
                  };

                return (
                  <View key={publicacion.id} style={styles.tarjeta}>
                    <Text style={styles.metadatos}>
                      Publicación {publicacion.id} · Usuario {publicacion.userId}
                    </Text>
                    <Text style={styles.tituloPublicacion}>{texto.title}</Text>
                    <Text style={styles.cuerpoPublicacion}>{texto.body}</Text>
                  </View>
                );
              })
            ) : (
              <Text style={styles.textoEstado}>La API no devolvió publicaciones.</Text>
            )}
          </View>
        ) : null}

        <Pressable
          style={[styles.boton, cargando && styles.botonDeshabilitado]}
          onPress={reintentarConsulta}
          disabled={cargando}
          accessibilityRole="button"
          accessibilityLabel="Volver a consultar"
          accessibilityState={{ disabled: cargando }}
        >
          <Text style={styles.textoBoton}>
            {cargando ? 'Consultando...' : 'Volver a consultar'}
          </Text>
        </Pressable>

        <Pressable
          style={[styles.boton, styles.botonSecundario, cargando && styles.botonDeshabilitado]}
          onPress={simularErrorDeConexion}
          disabled={cargando}
          accessibilityRole="button"
          accessibilityLabel="Simular error de conexión"
          accessibilityState={{ disabled: cargando }}
        >
          <Text style={styles.textoBotonSecundario}>Simular error de conexión</Text>
        </Pressable>

        <View style={styles.aplicacion}>
          <Text style={styles.tituloAplicacion}>Cómo aplicarlo a Dulce Juliano</Text>
          <Text style={styles.descripcionAplicacion}>
            Un servicio propio podría entregar el catálogo de pasteles, precios y disponibilidad.
            La aplicación consultaría ese endpoint y mostraría sus datos con estados de carga y
            error; luego se podrían agregar búsqueda, actualización y almacenamiento local.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    paddingTop: Platform.OS === 'web' ? 48 : 0,
    backgroundColor: '#FFF9F1',
  },
  lista: {
    flex: 1,
  },
  contenido: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
    gap: 16,
  },
  introduccion: {
    gap: 4,
  },
  tituloSeccion: {
    fontSize: 18,
    fontWeight: '700',
    color: '#38271F',
  },
  descripcion: {
    fontSize: 13,
    lineHeight: 20,
    color: '#7C6B60',
  },
  estado: {
    minHeight: 88,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },
  textoEstado: {
    flex: 1,
    fontSize: 14,
    color: '#7C6B60',
  },
  estadoError: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    backgroundColor: '#FCE9E7',
  },
  tituloError: {
    fontSize: 15,
    fontWeight: '700',
    color: '#9B2C24',
  },
  textoError: {
    fontSize: 13,
    lineHeight: 20,
    color: '#7C2924',
  },
  publicaciones: {
    gap: 12,
  },
  total: {
    fontSize: 14,
    fontWeight: '600',
    color: '#38271F',
  },
  tarjeta: {
    padding: 16,
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E8D9D3',
    backgroundColor: '#FFFFFF',
  },
  metadatos: {
    fontSize: 12,
    color: '#933F57',
  },
  tituloPublicacion: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '700',
    color: '#38271F',
    textTransform: 'capitalize',
  },
  cuerpoPublicacion: {
    fontSize: 13,
    lineHeight: 20,
    color: '#7C6B60',
  },
  boton: {
    minHeight: 48,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#933F57',
  },
  botonDeshabilitado: {
    opacity: 0.6,
  },
  textoBoton: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  botonSecundario: {
    borderWidth: 1,
    borderColor: '#933F57',
    backgroundColor: '#FFF9F1',
  },
  botonAutenticacion: {
    padding: 16,
    gap: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E8D9D3',
    backgroundColor: '#FFFFFF',
  },
  textoBotonAutenticacion: {
    fontSize: 15,
    fontWeight: '700',
    color: '#933F57',
  },
  descripcionAutenticacion: {
    fontSize: 13,
    lineHeight: 20,
    color: '#7C6B60',
  },
  textoBotonSecundario: {
    fontSize: 14,
    fontWeight: '600',
    color: '#933F57',
  },
  aplicacion: {
    padding: 16,
    gap: 8,
    borderRadius: 14,
    backgroundColor: '#F7F0E8',
  },
  tituloAplicacion: {
    fontSize: 15,
    fontWeight: '700',
    color: '#38271F',
  },
  descripcionAplicacion: {
    fontSize: 13,
    lineHeight: 20,
    color: '#7C6B60',
  },
});
