import { createParamDecorator, ExecutionContext, UnauthorizedException } from '@nestjs/common';

/**
 * organizationId del usuario autenticado (viene del JWT, nunca del cliente).
 * Todas las consultas del panel deben filtrar por este valor.
 */
export const OrgId = createParamDecorator((_: unknown, ctx: ExecutionContext): string => {
  const org = ctx.switchToHttp().getRequest().user?.organizationId;
  if (!org) throw new UnauthorizedException();
  return org;
});
