import type { Espacio } from './espacio.types';
import type { Usuario } from './usuario.type';

/**
 * Define la estructura de la relación entre un Usuario (encargado) y un Espacio.
 * Se basa en el modelo EncargadoEspacio de Django y el tipo EncargadoEspacioType de Graphene.
 */
export interface EncargadoEspacio {
  id: string;
  usuario: Usuario;
  espacio: Espacio;
}

/**
 * Define la estructura de la respuesta de la query para obtener todas las asignaciones
 * de encargados a espacios. Corresponde a la query `all_encargados_espacio`.
 */
export interface GetAllEncargadosEspacioResponse {
  allEncargadosEspacio: EncargadoEspacio[];
}

export interface GetEspaciosByEncargadoResponse {
  espaciosByEncargado: {
    id: string;
    nombre: string;
    codigo: string;
  }[];
}