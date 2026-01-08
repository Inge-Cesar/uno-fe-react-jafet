/**
 * Define la estructura de un objeto Edificio, basándose en el modelo de Django
 * y el tipo de Graphene (EdificioType).
 */
export interface Edificio {
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  imagen: string | null;
  direccion: string | null;
  telefono: string | null;
  emailContacto: string | null;
  activo: boolean;
}

/**
 * Define la estructura de la respuesta de la query para obtener todos los edificios.
 * Corresponde a la query `all_edificios`.
 */
export interface GetAllEdificiosResponse {
  allEdificios: Edificio[];
}

/**
 * Define la estructura de la respuesta de la query para obtener un edificio por su ID.
 * Corresponde a la query `edificio_by_id`.
 */
export interface GetEdificioByIdResponse {
  edificioById: Edificio | null;
}