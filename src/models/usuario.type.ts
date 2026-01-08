import type { Rol } from './rol.type';

/**
 * Define la estructura de un objeto Usuario, basándose en el modelo de Django
 * y el tipo de Graphene (UserType).
 */
export interface Usuario {
  id: string;
  nombre: string;
  apellido: string;
  correo: string;
  cedulaIdentidad: string;
  codigoInstitucional: string;
  imagen: string | null;
  rol: Rol;
  carrera?: string | null;
}

/**
 * Define la estructura de la respuesta de la query para obtener todos los usuarios.
 */
export interface GetAllUsersResponse {
  allUsers: Usuario[];
}

/**
 * Define la estructura de la respuesta de la query para obtener el usuario autenticado.
 */
export interface GetMeResponse {
  me: Usuario | null;
}

/**
 * Define la estructura de la respuesta de la query para obtener un usuario por su ID.
 */
export interface GetUserByIdResponse {
  userById: Usuario | null;
}