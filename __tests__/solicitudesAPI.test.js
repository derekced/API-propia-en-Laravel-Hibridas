import { afterEach, expect, jest, test } from '@jest/globals';
import { obtenerSolicitudes } from '../src/servicios/solicitudesAPI';

afterEach(() => {
  jest.restoreAllMocks();
});

test('consulta el endpoint de solicitudes y devuelve los datos', async () => {
  const datos = [{ id: 1, asunto: 'Pedido de prueba', estado: 'Pendiente' }];
  const fetch = jest.spyOn(global, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => datos,
  });

  await expect(obtenerSolicitudes()).resolves.toEqual(datos);
  expect(fetch).toHaveBeenCalledWith('http://127.0.0.1:8000/api/solicitudes');
});

test('informa errores HTTP y respuestas con formato inválido', async () => {
  jest.spyOn(global, 'fetch').mockResolvedValueOnce({
    ok: false,
    status: 503,
  });
  await expect(obtenerSolicitudes()).rejects.toThrow('código 503');

  jest.spyOn(global, 'fetch').mockResolvedValueOnce({
    ok: true,
    json: async () => [{ id: 1, asunto: 'Sin estado' }],
  });
  await expect(obtenerSolicitudes()).rejects.toThrow('formato esperado');
});
