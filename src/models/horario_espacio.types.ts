import type { Espacio } from './espacio.types';

/**
 * Define la estructura de un objeto HorarioEspacio, basándose en el modelo de Django
 * y el tipo de Graphene (HorarioEspacioType).
 */
export interface HorarioEspacio {
  id: string;
  espacio: Espacio;
  diaSemana: number;
  diaSemanaDisplay: string; // Campo extra del backend para mostrar el nombre del día
  horarioInicio: string;   // Graphene Time se serializa como string
  horarioFin: string;      // Graphene Time se serializa como string
  activo: boolean;
}

/**
 * Define la estructura de la respuesta de la query para obtener todos los horarios de espacio.
 * Corresponde a la query `all_horarios_espacio`.
 */
export interface GetAllHorariosEspacioResponse {
  allHorariosEspacio: HorarioEspacio[];
}

/**
 * Define la estructura de la respuesta de la query para obtener un horario de espacio por su ID.
 * Corresponde a la query `horario_espacio_by_id`.
 */
export interface GetHorarioEspacioByIdResponse {
  horarioEspacioById: HorarioEspacio | null;
}