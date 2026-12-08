# Panel administrativo, aislamiento por cliente y login con Google

Fecha: 2026-12-07.

## Aislamiento por cliente (multi-tenant)

- El cliente es la **organización**. Las 8 tablas de datos (`users`, `workers`, `trainings`, `scenarios`, `attempts`,
  `attempt_answers`, `certificates`, `audit_events`) tienen `organizationId` obligatorio e indexado.
- El `organizationId` sale **solo del JWT** (decorador `@OrgId()` en `apps/api/src/common/org-id.decorator.ts`),
  nunca de parámetros que envíe el navegador.
- Cada consulta del panel filtra por `organizationId` en la tabla principal **y en cada tabla unida**
  (`apps/api/src/admin/admin.service.ts`, `training.service.ts`). Buscar un id de otro cliente responde 404.
- Probado con dos clientes: el segundo ve 0 registros y recibe 404 al leer, editar o borrar datos del primero;
  el CSV sale vacío; sin token responde 401.
- Las rutas públicas (`/public/...`) usan el token del enlace o el id del intento; no exponen listados.

## Front (`apps/web/src/app`)

```
core/        auth (token, perfil, Google), interceptor, guard, URL de la API
layout/      shell: barra lateral, barra superior, menú de usuario (cerrar sesión), avisos y confirmaciones
shared/      icon (Lucide), list-state (búsqueda/filtros/orden/página), search-input, paginator,
             page-header, empty-state, toast, confirm, status (textos e insignias)
features/    auth/login · dashboard · trainings (lista, detalle, diálogos) · results (tabla reutilizable,
             detalle de intento) · workers · certificates
worker/      flujo público del trabajador y verificación (se rediseña en la fase de gamificación)
```

- Listados con paginación, orden y filtros **en el servidor** (`?q&page&pageSize&sort&dir&…`), con `httpResource`.
- Tema en `src/styles.css`: solo `--primary`, `--secondary`, `--tertiary` y grises. Los tintes se derivan con
  `color-mix`. No usar otros colores ni emojis en el panel; los íconos se registran en `shared/icon.ts`.

## Login con Google: cómo activarlo

1. Google Cloud Console → APIs y servicios → Credenciales → **Crear ID de cliente de OAuth** → tipo
   **Aplicación web**.
2. En **Orígenes autorizados de JavaScript** agregar `http://localhost:4400` (y luego el dominio real con https).
   Google no acepta IPs de red local, así que el botón no funciona entrando por `192.168.x.x`.
3. Copiar el ID de cliente en `apps/api/.env` → `GOOGLE_CLIENT_ID=...` y reiniciar la API.
4. El botón aparece solo en el login. Flujo: Google entrega un ID token → la API lo verifica (firma, audiencia,
   correo verificado) → si el correo ya existe, entra a su organización; si es nuevo, pide el nombre de la empresa
   y crea el cliente.

## Pendiente

- Migraciones de TypeORM: en producción `synchronize` está apagado y aún no hay migraciones, así que la base de
  Railway no tendría tablas. En local, los cambios de columnas se aplicaron a mano.
- Roles dentro de una organización (hoy todo usuario es `technician`) e invitar a más usuarios del mismo cliente.
