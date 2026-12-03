import { afterEach, expect, jest, test } from '@jest/globals';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import PublicacionesAPI from '../src/screens/PublicacionesAPI';

jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default
);

const URL_PUBLICACIONES = 'https://jsonplaceholder.typicode.com/posts?_limit=5';
const publicaciones = Array.from({ length: 5 }, (_, indice) => ({
  id: indice + 1,
  userId: 1,
  title: `titulo ${indice + 1}`,
  body: `contenido ${indice + 1}`,
}));
const titulosEnEspanol = [
  'Una respuesta clara y completa',
  'Cada situación tiene su contexto',
  'Resolver dificultades requiere práctica',
  'Conviene revisar la información',
  'Avanzar paso a paso',
];

afterEach(() => {
  jest.restoreAllMocks();
});

test('muestra la carga y luego presenta los cinco registros del endpoint', async () => {
  let resolverFetch;
  jest.spyOn(global, 'fetch').mockReturnValue(
    new Promise((resolve) => {
      resolverFetch = resolve;
    })
  );
  const vista = await render(<PublicacionesAPI />);

  expect(vista.getByText('Consultando publicaciones...')).toBeTruthy();
  expect(global.fetch).toHaveBeenCalledWith(URL_PUBLICACIONES);

  await act(async () => {
    resolverFetch({
      ok: true,
      json: async () => publicaciones,
    });
  });

  await waitFor(() => expect(vista.getByText('Registros cargados: 5')).toBeTruthy());
  titulosEnEspanol.forEach((titulo) => {
    expect(vista.getByText(titulo)).toBeTruthy();
  });
  expect(vista.getByText(/Presentar la información de forma ordenada/)).toBeTruthy();
  expect(vista.queryByText(publicaciones[0].title)).toBeNull();
});

test('informa el error de conexión y permite reintentar la consulta', async () => {
  const fetch = jest
    .spyOn(global, 'fetch')
    .mockRejectedValueOnce(new TypeError('Network request failed'))
    .mockResolvedValueOnce({
      ok: true,
      json: async () => publicaciones,
    });
  const vista = await render(<PublicacionesAPI />);

  await waitFor(() =>
    expect(vista.getByText('No se pudieron cargar las publicaciones')).toBeTruthy()
  );
  expect(vista.getByText(/Network request failed/)).toBeTruthy();

  await fireEvent.press(vista.getByRole('button', { name: 'Volver a consultar' }));

  await waitFor(() => expect(vista.getByText('Registros cargados: 5')).toBeTruthy());
  expect(fetch).toHaveBeenCalledTimes(2);
});

test('permite demostrar un error de conexión simulado y recuperarse al consultar', async () => {
  jest.spyOn(global, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => publicaciones,
  });
  const vista = await render(<PublicacionesAPI />);

  await waitFor(() => expect(vista.getByText('Registros cargados: 5')).toBeTruthy());
  await fireEvent.press(vista.getByRole('button', { name: 'Simular error de conexión' }));

  expect(vista.getByText(/Simulación: no hay conexión a internet/)).toBeTruthy();
  await fireEvent.press(vista.getByRole('button', { name: 'Volver a consultar' }));

  await waitFor(() => expect(vista.getByText('Registros cargados: 5')).toBeTruthy());
});
