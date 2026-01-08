/**
 * Tipos de datos para la entidad Rol.
 * Estos tipos coinciden con el schema de GraphQL y el modelo de Django.
 */

import type { Permiso } from './permiso.type';

/**
 * Representa la estructura de un objeto Rol.
 */
export interface Rol {
  id: string; // GraphQL ID se serializa como string
  nombre: string;
  descripcion?: string | null; // Corresponde a TextField(null=True, blank=True)
  permisos?: Permiso[]; // Permisos asignados al rol
}

/**
 * Tipos para las Queries de Roles
 */
export interface GetAllRolesResponse {
  allRoles: Rol[];
}

/**
 * Tipos para las Mutaciones de Roles
 */

// Variables para crear un rol
export interface CreateRolVariables {
  nombre: string;
  descripcion?: string | null;
}

// Variables para actualizar un rol
export interface UpdateRolVariables {
  id: string;
  nombre?: string;
  descripcion?: string | null;
}

// Variables para eliminar un rol
export interface DeleteRolVariables {
  id: string;
}

// Respuesta común para las mutaciones
export interface RolMutationResponse {
  success: boolean;
  message: string;
  rol?: Rol;
}