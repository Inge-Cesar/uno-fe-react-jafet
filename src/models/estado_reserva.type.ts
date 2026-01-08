/**
 * Define la estructura de un objeto EstadoReserva, basándose en el modelo de Django
 * y el tipo de Graphene (EstadoReservaType).
 */
export interface EstadoReserva {
  id: string;
  nombre: string;
  descripcion: string | null;
  colorHex: string;
}

/**
 * Define la estructura de la respuesta de la query para obtener todos los estados de reserva.
 * Corresponde a la query `all_estados_reserva`.
 */
export interface GetAllEstadosReservaResponse {
  allEstadosReserva: EstadoReserva[];
}

/**
 * Define la estructura de la respuesta de la query para obtener un estado de reserva por su ID.
 * Corresponde a la query `estado_reserva_by_id`.
 */
export interface GetEstadoReservaByIdResponse {
  estadoReservaById: EstadoReserva | null;
}