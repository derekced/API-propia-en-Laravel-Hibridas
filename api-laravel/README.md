# API Laravel de solicitudes

Backend separado de la aplicación Expo. El endpoint de práctica devuelve cinco solicitudes de ejemplo y no requiere base de datos.

## Requisitos

- PHP 8.2 o superior con las extensiones `curl`, `fileinfo`, `mbstring`, `openssl`, `pdo_sqlite`, `sqlite3` y `zip`.
- Composer 2.

## Ejecutar el backend

Desde PowerShell, en esta carpeta:

```powershell
composer install
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
php artisan key:generate
php artisan serve --host=0.0.0.0 --port=8000
```

Consulta `http://127.0.0.1:8000/api/solicitudes` en el navegador para comprobar el JSON. La ruta `GET /api/solicitudes` retorna objetos con `id`, `asunto` y `estado`.

El CORS permite cualquier origen para facilitar las pruebas locales de Expo Web. Esta configuración es solo para la actividad; debe restringirse antes de publicar el backend.

## Conectar la aplicación Expo

En la raíz del proyecto Expo, copia `.env.example` a `.env`. El valor predeterminado sirve para Expo Web en el mismo equipo. Para un emulador Android, usa `http://10.0.2.2:8000/api`; para un teléfono físico, usa la IP local del equipo que ejecuta Laravel, por ejemplo `http://192.168.1.20:8000/api`. Reinicia Expo después de cambiar `.env`.

Al probar desde otro dispositivo, ambos deben estar en la misma red. El servidor Laravel se inicia escuchando en la red local con `--host=0.0.0.0`.

## Pruebas

```powershell
php artisan test
```
