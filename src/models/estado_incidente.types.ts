/**
 * Interfaz que representa un Estado de Incidente.
 * Corresponde al modelo `EstadoIncidente` en el backend.
 */
export interface EstadoIncidente {
  id: number;
  nombre: string;
  descripcion?: string;
  colorHex: string;
}

/**
 * Respuesta de la query `GET_ALL_ESTADOS_INCIDENTE`.
 */
export interface GetAllEstadosIncidenteResponse {
  allEstadosIncidente: EstadoIncidente[];
}

/**
 * Respuesta de la query `GET_ESTADO_INCIDENTE_BY_ID`.
 */
export interface GetEstadoIncidenteByIdResponse {
  estadoIncidenteById: EstadoIncidente;
}
