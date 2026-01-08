import type { Permiso } from './permiso.type';

/**
 * Define la estructura de la respuesta de la query para obtener
 * los permisos asignados a un rol específico.
 */
export interface GetPermisosByRolResponse {
  permisosByRol: Permiso[];
}