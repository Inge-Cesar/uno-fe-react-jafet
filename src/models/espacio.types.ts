import type { Edificio } from './edificio.types';
import type { TipoEspacio } from './tipo_espacio.types';

/**
 * Define la estructura de un objeto Espacio, basándose en el modelo de Django
 * y el tipo de Graphene (EspacioType).
 */
export interface Espacio {
  id: string;
  edificio: Edificio;
  tipoEspacio: TipoEspacio;
  nombre: string;
  codigo: string;
  descripcion: string | null;
  imagen: string | null;
  capacidad: number;
  piso: string;
  horarioInicio: string; // Graphene Time se serializa como string
  horarioFin: string;    // Graphene Time se serializa como string
  anticipacionMinDias: number;
  activo: boolean;
}

/**
 * Define la estructura de la respuesta de la query para obtener todos los espacios.
 * Corresponde a la query `all_espacios`.
 */
export interface GetAllEspaciosResponse {
  allEspacios: Espacio[];
}

/**
 * Define la estructura de la respuesta de la query para obtener un espacio por su ID.
 * Corresponde a la query `espacio_by_id`.
 */
export interface GetEspacioByIdResponse {
  espacioById: Espacio | null;
}