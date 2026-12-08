# sst-evidencia

SaaS para capacitaciones de Seguridad y Salud en el Trabajo (Ecuador): el trabajador aprende
desde el móvil (micro-lecciones/escenarios) y la empresa obtiene **evidencia auditable** lista
para el SUT del Ministerio del Trabajo.

## Stack
NestJS · TypeORM · PostgreSQL (Railway) · pnpm. Frontend: por definir (web móvil/PWA para el
trabajador, panel web para el técnico SST).

## Estructura
- `apps/api` — API NestJS.
- `docs/` — análisis, decisiones y validación legal.

## Desarrollo
```bash
cd apps/api
corepack enable && pnpm install
cp .env.example .env   # DATABASE_URL de Railway
pnpm start:dev
```

## Railway
Servicio con *Root Directory* `apps/api`. Variables: `DATABASE_URL` (referencia al Postgres),
`NODE_ENV=production`. Build `pnpm build`, start `pnpm start:prod`. Health: `GET /health`.

## Pendiente antes de construir
Ver `docs/01-analisis.md` (validar con técnicos SST y con el Ministerio).
