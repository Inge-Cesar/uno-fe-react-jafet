/**
 * Define la estructura de un objeto Permiso, basándose en el modelo de Django
 * y el tipo de Graphene.
 */
export interface Permiso {
  id: string; // GraphQL ID se maneja como string en el frontend.
  nombre: string;
  codename: string;
  descripcion: string | null; // El campo puede ser nulo.
}

/**
 * Define la estructura de la respuesta de la query para obtener todos los permisos.
 */
export interface GetAllPermisosResponse {
  allPermisos: Permiso[];
}