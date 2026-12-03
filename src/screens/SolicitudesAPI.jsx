import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Encabezado from '../components/Encabezado';
import { obtenerSolicitudes } from '../servicios/solicitudesAPI';

function describirError(error) {
  const detalle = error instanceof Error ? error.message : 'Error desconocido.';
  return `No se pudieron consultar las solicitudes. ${detalle}`;
}

export default function SolicitudesAPI({ alVolver, alCerrarSesion }) {
  const [solicitudes, setSolicitudes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const solicitudActual = useRef(0);

  const consultarSolicitudes = useCallback(async () => {
    const idSolicitud = solicitudActual.current + 1;
    solicitudActual.current = idSolicitud;

    try {
      const datos = await obtenerSolicitudes();
      if (solicitudActual.current === idSolicitud) {
        setSolicitudes(datos);
      }
    } catch (errorConsulta) {
      if (solicitudActual.current === idSolicitud) {
        setSolicitudes([]);
        setError(describirError(errorConsulta));
      }
    } finally {
      if (solicitudActual.current === idSolicitud) {
        setCargando(false);
      }
    }
  }, []);

  useEffect(() => {
    const idSolicitud = solicitudActual.current + 1;
    solicitudActual.current = idSolicitud;
    let activa = true;

    obtenerSolicitudes()
      .then((datos) => {
        if (activa && solicitudActual.current === idSolicitud) {
          setSolicitudes(datos);
        }
      })
      .catch((errorConsulta) => {
        if (activa && solicitudActual.current === idSolicitud) {
          setSolicitudes([]);
          setError(describirError(errorConsulta));
        }
      })
      .finally(() => {
        if (activa && solicitudActual.current === idSolicitud) {
          setCargando(false);
        }
      });

    return () => {
      activa = false;
      solicitudActual.current += 1;
    };
  }, []);

  const reintentarConsulta = () => {
    setCargando(true);
    setError('');
    void consultarSolicitudes();
  };

  const simularErrorDeConexion = () => {
    solicitudActual.current += 1;
    setSolicitudes([]);
    setCargando(false);
    setError('Simulación: no hay conexión a internet. La consulta no pudo completarse.');
  };

  return (
    <SafeAreaView
      edges={{ top: 'maximum', left: 'additive', right: 'additive' }}
      style={styles.pantalla}
    >
      <Encabezado
        titulo="Solicitudes API"
        subtitulo="Datos consultados desde Laravel"
        compacto
        alCerrarSesion={alCerrarSesion}
      />

      <FlatList
        data={solicitudes}
        keyExtractor={(solicitud) => String(solicitud.id)}
        contentContainerStyle={styles.contenido}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.encabezadoLista}>
            <Pressable
              style={styles.botonVolver}
              onPress={alVolver}
              accessibilityRole="button"
              accessibilityLabel="Volver a publicaciones API"
            >
              <Text style={styles.textoVolver}>‹  Volver a publicaciones API</Text>
            </Pressable>
            <View style={styles.introduccion}>
              <Text style={styles.tituloSeccion}>Solicitudes recibidas</Text>
              <Text style={styles.descripcion}>
                Registros entregados por el endpoint GET /api/solicitudes.
              </Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          cargando ? (
            <View style={styles.estado} accessibilityLiveRegion="polite">
              <ActivityIndicator color="#933F57" accessibilityLabel="Cargando solicitudes" />
              <Text style={styles.textoEstado}>Consultando solicitudes...</Text>
            </View>
          ) : error ? (
            <View style={[styles.estado, styles.estadoError]} accessibilityLiveRegion="polite">
              <Text style={styles.tituloError} accessibilityRole="alert">
                No se pudieron cargar las solicitudes
              </Text>
              <Text style={styles.textoError}>{error}</Text>
            </View>
          ) : (
            <Text style={styles.textoEstado}>La API no devolvió solicitudes.</Text>
          )
        }
        renderItem={({ item }) => (
          <View style={styles.tarjeta}>
            <Text style={styles.metadatos}>Solicitud {item.id}</Text>
            <Text style={styles.asunto}>{item.asunto}</Text>
            <View style={styles.filaEstado}>
              <Text style={styles.etiquetaEstado}>Estado</Text>
              <Text style={styles.valorEstado}>{item.estado}</Text>
            </View>
          </View>
        )}
        ListFooterComponent={
          <View style={styles.botones}>
            <Pressable
              style={[styles.boton, cargando && styles.botonDeshabilitado]}
              onPress={reintentarConsulta}
              disabled={cargando}
              accessibilityRole="button"
              accessibilityLabel="Reintentar consulta de solicitudes"
              accessibilityState={{ disabled: cargando }}
            >
              <Text style={styles.textoBoton}>
                {cargando ? 'Consultando...' : 'Reintentar consulta'}
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.boton,
                styles.botonSecundario,
                cargando && styles.botonDeshabilitado,
              ]}
              onPress={simularErrorDeConexion}
              disabled={cargando}
              accessibilityRole="button"
              accessibilityLabel="Simular error de conexión"
              accessibilityState={{ disabled: cargando }}
            >
              <Text style={styles.textoBotonSecundario}>Simular error de conexión</Text>
            </Pressable>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    paddingTop: Platform.OS === 'web' ? 48 : 0,
    backgroundColor: '#FFF9F1',
  },
  contenido: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
    gap: 12,
  },
  encabezadoLista: {
    gap: 12,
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
  introduccion: {
    gap: 4,
    marginBottom: 4,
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
  asunto: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '700',
    color: '#38271F',
  },
  filaEstado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  etiquetaEstado: {
    fontSize: 13,
    color: '#7C6B60',
  },
  valorEstado: {
    fontSize: 13,
    fontWeight: '600',
    color: '#933F57',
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
  botones: {
    gap: 12,
    marginTop: 4,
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
  textoBotonSecundario: {
    fontSize: 14,
    fontWeight: '600',
    color: '#933F57',
  },
});
