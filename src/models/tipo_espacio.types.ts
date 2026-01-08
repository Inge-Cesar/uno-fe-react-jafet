/**
 * Define la estructura de un objeto TipoEspacio, basándose en el modelo de Django
 * y el tipo de Graphene (TipoEspacioType).
 */
export interface TipoEspacio {
  id: string;
  nombre: string;
  descripcion: string | null;
}

/**
 * Define la estructura de la respuesta de la query para obtener todos los tipos de espacio.
 * Corresponde a la query `all_tipos_espacio`.
 */
export interface GetAllTiposEspacioResponse {
  allTiposEspacio: TipoEspacio[];
}

/**
 * Define la estructura de la respuesta de la query para obtener un tipo de espacio por su ID.
 * Corresponde a la query `tipo_espacio_by_id`.
 */
export interface GetTipoEspacioByIdResponse {
  tipoEspacioById: TipoEspacio | null;
}