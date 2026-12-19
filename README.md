# Sistema de Acta Digital Arbitral

Aplicación web para que los **árbitros de fútbol registren lo que ocurre en un partido** y para que el administrador gestione a los árbitros: programación de partidos, acta oficial con goles y tarjetas por minuto, y cuentas propias para cada árbitro.

Entrega 3 de Desarrollo Web y Móvil (CIT2008, UDP): el frontend de la Entrega 2 deja de usar mocks y consume una **API REST propia** con base de datos y autenticación real.

**Integrantes:**

- Carlos Benavides (@CBenavidesP)
- Roberto Sánchez (@waterloozz)
- Josefa Solís (@josefasolis1-hue)

---

## Tecnologías

| Pieza | Versión | Uso |
|---|---|---|
| Node.js | 22 | Runtime del backend y del servidor de desarrollo |
| Express | 5 | Servidor y rutas de la API (`backend/`) |
| Sequelize + sqlite3 | 6 / 5 | ORM y base de datos SQLite (`backend/datos/app.sqlite`) |
| bcryptjs | 3 | Hash de contraseñas |
| jsonwebtoken | 9 | Sesión con JWT (`Authorization: Bearer`) |
| cors | 2 | CORS limitado al origen del frontend |
| Alpine.js | 3.14.9 (npm) | Interactividad del frontend |
| Tailwind CSS | 4 (`@tailwindcss/vite`) | Estilos, compilados por Vite con el tema de `comun/estilos.css` |
| Inter y Archivo | Fontsource (npm) | Tipografías, servidas desde el propio proyecto |
| Vite | 8 | Servidor de desarrollo y build del frontend |

## Instalación y ejecución

Requisitos: **Node.js 22** (`node -v`) y npm.

```bash
git clone https://github.com/waterloozz/Futbol-desarrollo.git
cd Futbol-desarrollo

# Backend
cd backend
npm install
cp .env.example .env
npm run sembrar        # crea la base desde cero con los datos de prueba
npm run dev            # API en http://localhost:3000/api

# Frontend (en otra terminal, desde la raíz del repositorio)
npm install
cp .env.example .env
npm run dev            # frontend en http://localhost:5173
```

Para producción, `npm run build` deja el sitio estático en `dist/`.

`npm run sembrar` borra y vuelve a crear la base: sirve también para volver a los datos originales.

## Variables de entorno

**Backend** (`backend/.env`, copiar de `backend/.env.example`):

| Variable | Ejemplo | Para qué sirve |
|---|---|---|
| `PUERTO` | `3000` | Puerto donde escucha la API |
| `JWT_SECRETO` | texto largo y aleatorio | Secreto con que se firman y verifican los tokens |
| `JWT_EXPIRA` | `2h` | Duración de la sesión |
| `ORIGEN_FRONTEND` | `http://localhost:5173` | Único origen aceptado por CORS |

**Frontend** (`.env` en la raíz, copiar de `.env.example`):

| Variable | Ejemplo | Para qué sirve |
|---|---|---|
| `VITE_API_URL` | `http://localhost:3000/api` | Dirección de la API; `vite.config.js` la inyecta en todas las páginas |

## Credenciales de prueba

Funcionan justo después de `npm run sembrar`:

| Rol | Email | Contraseña |
|---|---|---|
| Administrador | `admin@futbolapp.cl` | `admin123` |
| Árbitro | `arbitro@futbolapp.cl` | `arbitro123` |

Los otros árbitros usan la primera parte de su email seguida de `123` (por ejemplo `jperez@futbolapp.cl` / `jperez123`).

- **Árbitro:** ve todos los partidos, pero solo edita, elimina y registra acontecimientos en **los partidos que tiene asignados**.
- **Administrador:** puede modificar cualquier partido y gestiona árbitros en **Usuarios**.

## Vistas

| Vista | Archivo | Acceso |
|---|---|---|
| Portada (presentación del producto) | `index.html` | Pública |
| Iniciar sesión | `login/index.html` | Pública |
| Crear cuenta | `login/registro.html` | Pública |
| Inicio (resumen del torneo) | `usuario/dashboard.html` | Con sesión |
| Partidos y acta oficial | `usuario/partidos.html` | Con sesión |
| Perfil | `usuario/perfil.html` | Con sesión |
| Usuarios (registro de árbitros) | `admin/usuarios.html` | Solo administrador |
| Página no encontrada | `404.html` | Pública |

## API REST

Todas las rutas van bajo `/api`. Las privadas exigen `Authorization: Bearer <token>`, que se obtiene en el login o el registro.

### Formato de respuesta

```js
{ "data": { ... } }                                           // 200 o 201
{ "data": [ ... ], "meta": { "pagina": 1, "limite": 12, "total": 12, "paginas": 1 } }
{ "error": "Revisa los datos.", "errores": { "campo": "mensaje" } }   // 4xx o 5xx
// 204: sin cuerpo (eliminación y logout)
```

### Endpoints

| Método | Ruta | Sesión | Respuestas |
|---|---|---|---|
| POST | `/api/auth/registro` | No | 201 · 409 · 422 |
| POST | `/api/auth/login` | No | 200 · 401 · 422 |
| GET | `/api/auth/yo` | Sí | 200 · 401 |
| POST | `/api/auth/logout` | Sí | 204 · 401 |
| GET | `/api/resumen` | Sí | 200 · 401 |
| GET | `/api/perfil` | Sí | 200 · 401 |
| PUT | `/api/perfil` | Sí | 200 · 401 · 422 |
| GET | `/api/equipos` | Sí | 200 · 401 |
| GET | `/api/equipos/:id` | Sí | 200 · 401 · 404 |
| GET | `/api/partidos` | Sí | 200 · 400 · 401 |
| GET | `/api/partidos/:id` | Sí | 200 · 401 · 404 |
| POST | `/api/partidos` | Sí | 201 · 401 · 422 |
| PUT | `/api/partidos/:id` | Árbitro asignado o admin | 200 · 401 · 403 · 404 · 422 |
| DELETE | `/api/partidos/:id` | Árbitro asignado o admin | 204 · 401 · 403 · 404 |
| GET | `/api/partidos/:id/acontecimientos` | Sí | 200 · 401 · 404 |
| GET | `/api/partidos/:id/acontecimientos/:acontecimientoId` | Sí | 200 · 401 · 404 |
| POST | `/api/partidos/:id/acontecimientos` | Árbitro asignado o admin | 201 · 401 · 403 · 404 · 422 |
| PUT | `/api/partidos/:id/acontecimientos/:acontecimientoId` | Árbitro asignado o admin | 200 · 401 · 403 · 404 · 422 |
| DELETE | `/api/partidos/:id/acontecimientos/:acontecimientoId` | Árbitro asignado o admin | 204 · 401 · 403 · 404 |
| GET | `/api/arbitros` | Admin | 200 · 401 · 403 |
| GET | `/api/arbitros/:id` | Admin | 200 · 401 · 403 · 404 |
| POST | `/api/arbitros` | Admin | 201 · 401 · 403 · 409 · 422 |
| DELETE | `/api/arbitros/:id` | Admin | 204 · 401 · 403 · 404 |

Cualquier ruta puede responder **500** ante un error inesperado (mensaje genérico, sin detalles internos) y **404** si la ruta no existe.

**Listado de partidos:** `GET /api/partidos?busqueda=colo&estado=finalizado&orden=recientes&pagina=1&limite=12`

| Parámetro | Valores |
|---|---|
| `busqueda` | Texto en equipo local, visitante o estadio |
| `estado` | `programado` o `finalizado` |
| `orden` | `recientes` (por defecto), `antiguos` o `local` |
| `pagina` / `limite` | Enteros positivos; `limite` máximo 50 (por defecto 12) |

Registrar o eliminar un acontecimiento actualiza solo el marcador y las tarjetas del partido.

### Pruebas de la API

`backend/peticiones.http` tiene una petición por endpoint, incluidos los casos de error (sin token, sin permiso, datos inválidos, id inexistente). Se ejecuta con la extensión **REST Client** de VS Code, con la API levantada y la base recién sembrada.

## Modelo de datos

```
Usuario (id, nombre, email único, passwordHash, rol admin|arbitro, rut único, telefono, categoria, asociacion)
  └── 1 : N ── Partido (id, fecha, hora, local, visitante, golesLocal, golesVisitante,
                        amarillas, rojas, estado programado|finalizado, cancha, observaciones, arbitroId)
                 └── 1 : N ── Acontecimiento (id, minuto 1-130, equipo, jugador,
                                              tipo Gol|Tarjeta amarilla|Tarjeta roja, partidoId)
Equipo (id, nombre único, iniciales, ciudad, estadio)   Catálogo para los formularios de partido
```

Las asociaciones se declaran en `backend/src/modelos/index.js`. Al eliminar un partido se eliminan sus acontecimientos; al eliminar un árbitro sus partidos quedan sin árbitro asignado. Los datos de siembra están en `backend/semilla/*.json`.

## Estructura

```
Futbol-desarrollo/
├── index.html, 404.html, vite.config.js, .env.example
├── landing/          Estilos y animaciones de la portada
├── login/            Login y crear cuenta
├── public/           Ícono del sitio
├── usuario/          Inicio, partidos (con acta) y perfil
├── admin/            Registro de árbitros
├── comun/
│   ├── estilos.css   Tailwind, colores de la marca y tipografías
│   ├── alpine.js     Arranque de Alpine
│   ├── api.js        Única puerta hacia la API (fetch + token Bearer)
│   ├── sesion.js     Protección de rutas por sesión y rol
│   └── ...           Menú, componentes y lógica de partidos
├── backend/
│   ├── package.json, .env.example, peticiones.http
│   ├── semilla/      JSON con los datos de prueba
│   ├── scripts/sembrar.js
│   └── src/
│       ├── servidor.js, app.js, db.js
│       ├── modelos/        Un archivo por modelo + index.js con las relaciones
│       ├── rutas/          Método, URL y orden de los middlewares
│       ├── controladores/  Lógica de cada endpoint
│       ├── middlewares/    autenticar, soloAdmin, permisos, errores
│       └── utils/          Validación y formato de respuestas
└── ia/               Registros de uso de IA
```

En el frontend ninguna vista usa `fetch`: todo pasa por `comun/api.js`. `localStorage` solo guarda el token y los datos de sesión; si la API responde 401, se borra la sesión y se vuelve al login con el aviso *"Tu sesión expiró"*.

## Uso de IA

Ver el índice en [`ia/README.md`](ia/README.md).
