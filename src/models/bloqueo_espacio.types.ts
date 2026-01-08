import type { Espacio } from './espacio.types';
import type { Usuario } from './usuario.type';

/**
 * Define los tipos de bloqueo de espacio disponibles.
 * Corresponde a TIPO_BLOQUEO_CHOICES en el modelo de Django.
 */
export type TipoBloqueo =
  | 'MANTENIMIENTO'
  | 'EVENTO_ESPECIAL'
  | 'CIERRE_ADMINISTRATIVO'
  | 'OTRO';

/**
 * Define la estructura de un objeto BloqueoEspacio, basándose en el modelo de Django
 * y el tipo de Graphene (BloqueoEspacioType).
 */
export interface BloqueoEspacio {
  id: string;
  espacio: Espacio;
  fechaInicio: string; // Graphene DateTime se serializa como string (ISO 8601)
  fechaFin: string;    // Graphene DateTime se serializa como string (ISO 8601)
  motivo: string;
  tipoBloqueo: TipoBloqueo;
  creadoPor: Usuario | null;
  activo: boolean;
}

/**
 * Define la estructura de la respuesta de la query para obtener todos los bloqueos de espacio.
 * Corresponde a la query `all_bloqueos_espacio`.
 */
export interface GetAllBloqueosEspacioResponse {
  allBloqueosEspacio: BloqueoEspacio[];
}

/**
 * Define la estructura de la respuesta de la query para obtener un bloqueo de espacio por su ID.
 * Corresponde a la query `bloqueo_espacio_by_id`.
 */
export interface GetBloqueoEspacioByIdResponse {
  bloqueoEspacioById: BloqueoEspacio | null;
}