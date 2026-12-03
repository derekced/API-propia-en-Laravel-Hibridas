import { afterEach, expect, jest, test } from '@jest/globals';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import AutenticacionToken from '../src/screens/AutenticacionToken';

jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default
);

afterEach(() => {
  jest.restoreAllMocks();
});

test('obtiene un token sin mostrarlo y envía el bearer al recurso protegido', async () => {
  const fetch = jest
    .spyOn(global, 'fetch')
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ accessToken: 'secreto-del-test' }),
    })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        firstName: 'Emily',
        lastName: 'Johnson',
        username: 'emilys',
        email: 'emily@example.com',
      }),
    });
  const vista = await render(<AutenticacionToken alVolver={jest.fn()} />);

  await fireEvent.press(vista.getByRole('button', { name: 'Iniciar sesión y obtener token' }));
  await waitFor(() => expect(vista.getByText(/Autenticación correcta/)).toBeTruthy());
  expect(fetch).toHaveBeenCalledWith(
    'https://dummyjson.com/auth/login',
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ username: 'emilys', password: 'emilyspass' }),
    })
  );
  expect(vista.queryByText('secreto-del-test')).toBeNull();

  await fireEvent.press(vista.getByRole('button', { name: 'Consultar recurso protegido' }));
  await waitFor(() => expect(vista.getByText('Acceso autorizado al recurso protegido.')).toBeTruthy());
  expect(fetch).toHaveBeenLastCalledWith('https://dummyjson.com/auth/me', {
    headers: { Authorization: 'Bearer secreto-del-test' },
  });
  expect(vista.getByText('Emily Johnson')).toBeTruthy();
  expect(vista.queryByText('secreto-del-test')).toBeNull();
});

test('muestra claramente el rechazo de credenciales inválidas', async () => {
  jest.spyOn(global, 'fetch').mockResolvedValue({
    ok: false,
    status: 400,
    json: async () => ({ message: 'Invalid credentials' }),
  });
  const vista = await render(<AutenticacionToken alVolver={jest.fn()} />);
  await fireEvent.press(vista.getByRole('button', { name: 'Iniciar sesión y obtener token' }));

  await waitFor(() =>
    expect(vista.getByText(/Credenciales incorrectas/)).toBeTruthy()
  );
  expect(vista.queryByText('Sesión activa')).toBeNull();
});

test('una respuesta 401 al recurso protegido elimina el token de la sesión', async () => {
  jest
    .spyOn(global, 'fetch')
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ accessToken: 'secreto-del-test' }),
    })
    .mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => {
        throw new SyntaxError('No JSON body');
      },
    });
  const vista = await render(<AutenticacionToken alVolver={jest.fn()} />);

  await fireEvent.press(vista.getByRole('button', { name: 'Iniciar sesión y obtener token' }));
  await waitFor(() => expect(vista.getByText(/Autenticación correcta/)).toBeTruthy());
  await fireEvent.press(vista.getByRole('button', { name: 'Consultar recurso protegido' }));

  await waitFor(() =>
    expect(vista.getByText(/el servidor respondió HTTP 401/)).toBeTruthy()
  );
  expect(vista.queryByText('Sesión activa')).toBeNull();
  expect(vista.queryByText('secreto-del-test')).toBeNull();
});

test('prueba el rechazo con un token inválido sin revelar el valor ni cerrar la sesión activa', async () => {
  const fetch = jest
    .spyOn(global, 'fetch')
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ accessToken: 'secreto-del-test' }),
    })
    .mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({ message: 'Invalid/Expired Token' }),
    });
  const vista = await render(<AutenticacionToken alVolver={jest.fn()} />);

  await fireEvent.press(vista.getByRole('button', { name: 'Iniciar sesión y obtener token' }));
  await waitFor(() => expect(vista.getByText(/Autenticación correcta/)).toBeTruthy());
  await fireEvent.press(
    vista.getByRole('button', { name: 'Probar acceso denegado (HTTP 401)' })
  );

  await waitFor(() =>
    expect(
      vista.getByText(
        'Acceso denegado: el servidor respondió HTTP 401. El token no es válido o expiró.'
      )
    ).toBeTruthy()
  );
  expect(fetch).toHaveBeenLastCalledWith('https://dummyjson.com/auth/me', {
    headers: { Authorization: 'Bearer token-invalido-de-prueba' },
  });
  expect(vista.getByText('Sesión activa')).toBeTruthy();
  expect(vista.queryByText('token-invalido-de-prueba')).toBeNull();
  expect(vista.queryByText('secreto-del-test')).toBeNull();
});

test('cerrar sesión de prueba elimina el token y limpia la contraseña', async () => {
  jest.spyOn(global, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => ({ accessToken: 'secreto-del-test' }),
  });
  const vista = await render(<AutenticacionToken alVolver={jest.fn()} />);
  await fireEvent.press(vista.getByRole('button', { name: 'Iniciar sesión y obtener token' }));
  await waitFor(() => expect(vista.getByText('Sesión activa')).toBeTruthy());
  await fireEvent.press(vista.getByRole('button', { name: 'Cerrar sesión de prueba' }));

  expect(vista.queryByText('Sesión activa')).toBeNull();
  expect(vista.getByText('Sesión de prueba cerrada y token eliminado.')).toBeTruthy();
  expect(vista.queryByText('secreto-del-test')).toBeNull();
});
