import type { Usuario } from './usuario.type';
import type { Espacio } from './espacio.types';
import type { EstadoReserva } from './estado_reserva.type';

/**
 * Define la estructura de un objeto Reserva, basándose en el modelo de Django
 * y el tipo de Graphene (ReservaType).
 */
export interface Reserva {
  id: string;
  codigo: string;
  fechaSolicitud: string; // Graphene DateTime se serializa como string (ISO 8601)
  usuario: Usuario;
  espacio: Espacio;
  estadoReserva: EstadoReserva;
  horaInicio: string; // Graphene DateTime se serializa como string (ISO 8601)
  horaFin: string;    // Graphene DateTime se serializa como string (ISO 8601)
  motivo: string;
  aprobadoPor: Usuario | null;
  fechaAprobacion: string | null; // Graphene DateTime se serializa como string (ISO 8601)
  motivoRechazo: string | null;
  cantidadPersonas?: number;
}

/**
 * Define la estructura de la respuesta de la query para obtener todas las reservas.
 * Corresponde a la query `all_reservas`.
 */
export interface GetAllReservasResponse {
  allReservas: Reserva[];
}

/**
 * Define la estructura de la respuesta de la query para obtener una reserva por su ID.
 * Corresponde a la query `reserva_by_id`.
 */
export interface GetReservaByIdResponse {
  reservaById: Reserva | null;
}

/**
 * Define la estructura de la respuesta de la query para obtener las reservas del usuario autenticado.
 * Corresponde a la query `my_reservas`.
 */
export interface GetMyReservasResponse {
  myReservas: Reserva[];
}

export interface GetMyManagedSpaceReservationsResponse {
  myManagedSpaceReservations: Reserva[];
}