import { afterEach, expect, jest, test } from '@jest/globals';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import PublicacionesAPI from '../src/screens/PublicacionesAPI';
import SolicitudesAPI from '../src/screens/SolicitudesAPI';
import { obtenerSolicitudes } from '../src/servicios/solicitudesAPI';

jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default
);
jest.mock('../src/servicios/solicitudesAPI', () => ({
  obtenerSolicitudes: jest.fn(),
}));

const solicitudes = [
  { id: 1, asunto: 'Pastel de chocolate para cumpleaños', estado: 'Pendiente' },
  { id: 2, asunto: 'Confirmación del pedido DJ-1024', estado: 'En preparación' },
  { id: 3, asunto: 'Disponibilidad para pastel de bodas', estado: 'Respondida' },
  { id: 4, asunto: 'Cotización para mesa de postres', estado: 'Pendiente' },
  { id: 5, asunto: 'Cambio de fecha de entrega', estado: 'Resuelta' },
];

afterEach(() => {
  jest.restoreAllMocks();
  jest.clearAllMocks();
});

test('se puede abrir la pantalla de solicitudes desde Publicaciones API', async () => {
  jest.spyOn(global, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => [],
  });
  obtenerSolicitudes.mockResolvedValueOnce(solicitudes);
  const vista = await render(<PublicacionesAPI />);

  await fireEvent.press(
    vista.getByRole('button', { name: 'Abrir solicitudes de la API Laravel' })
  );

  await waitFor(() => expect(vista.getByText('Solicitudes recibidas')).toBeTruthy());
  expect(vista.getByText('Pastel de chocolate para cumpleaños')).toBeTruthy();
});

test('muestra la carga y luego presenta las solicitudes recibidas', async () => {
  let resolverConsulta;
  obtenerSolicitudes.mockReturnValue(
    new Promise((resolve) => {
      resolverConsulta = resolve;
    })
  );
  const vista = await render(<SolicitudesAPI alVolver={jest.fn()} />);

  expect(vista.getByText('Consultando solicitudes...')).toBeTruthy();

  await act(async () => {
    resolverConsulta(solicitudes);
  });

  await waitFor(() =>
    expect(vista.getByText('Pastel de chocolate para cumpleaños')).toBeTruthy()
  );
  expect(vista.getByText('Solicitudes recibidas')).toBeTruthy();
  expect(vista.getByText('En preparación')).toBeTruthy();
  expect(obtenerSolicitudes).toHaveBeenCalledTimes(1);
});

test('muestra el error y permite reintentar la consulta', async () => {
  obtenerSolicitudes
    .mockRejectedValueOnce(new TypeError('Network request failed'))
    .mockResolvedValueOnce(solicitudes);
  const vista = await render(<SolicitudesAPI alVolver={jest.fn()} />);

  await waitFor(() =>
    expect(vista.getByText('No se pudieron cargar las solicitudes')).toBeTruthy()
  );
  expect(vista.getByText(/Network request failed/)).toBeTruthy();

  await fireEvent.press(
    vista.getByRole('button', { name: 'Reintentar consulta de solicitudes' })
  );

  await waitFor(() =>
    expect(vista.getByText('Pastel de chocolate para cumpleaños')).toBeTruthy()
  );
  expect(obtenerSolicitudes).toHaveBeenCalledTimes(2);
});

test('permite simular un error de conexión y recuperarse al reintentar', async () => {
  obtenerSolicitudes
    .mockResolvedValueOnce(solicitudes)
    .mockResolvedValueOnce(solicitudes);
  const vista = await render(<SolicitudesAPI alVolver={jest.fn()} />);

  await waitFor(() =>
    expect(vista.getByText('Pastel de chocolate para cumpleaños')).toBeTruthy()
  );
  await fireEvent.press(vista.getByRole('button', { name: 'Simular error de conexión' }));

  expect(vista.getByText(/Simulación: no hay conexión a internet/)).toBeTruthy();
  await fireEvent.press(
    vista.getByRole('button', { name: 'Reintentar consulta de solicitudes' })
  );

  await waitFor(() =>
    expect(vista.getByText('Pastel de chocolate para cumpleaños')).toBeTruthy()
  );
});
