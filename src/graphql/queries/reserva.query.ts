import { gql } from '@apollo/client';

/**
 * Query para obtener una lista de reservas.
 * Permite filtrar por espacio, usuario y estado.
 * La visibilidad de los datos se controla en el backend según el rol del usuario.
 * Corresponde a `all_reservas` en el backend.
 */
export const GET_ALL_RESERVAS = gql`
  query GetAllReservas($espacioId: ID, $usuarioId: ID, $estadoId: ID) {
    allReservas(espacioId: $espacioId, usuarioId: $usuarioId, estadoId: $estadoId) {
      id
      codigo
      fechaSolicitud
      horaInicio
      horaFin
      motivo
      usuario {
        id
        nombre
        apellido
        carrera
      }
      espacio {
        id
        nombre
      }
      estadoReserva {
        id
        nombre
        colorHex
      }
    }
  }
`;

/**
 * Query para obtener los detalles completos de una reserva por su ID.
 * Corresponde a `reserva_by_id` en el backend.
 */
export const GET_RESERVA_BY_ID = gql`
  query GetReservaById($id: ID!) {
    reservaById(id: $id) {
      id
      codigo
      fechaSolicitud
      horaInicio
      horaFin
      motivo
      motivoRechazo
      fechaAprobacion
      usuario {
        id
        nombre
        apellido
        correo
        carrera
      }
      espacio {
        id
        nombre
        codigo
        edificio {
          nombre
        }
      }
      estadoReserva {
        id
        nombre
        colorHex
      }
      aprobadoPor {
        id
        nombre
        apellido
      }
    }
  }
`;

/**
 * Query para obtener las reservas del usuario autenticado.
 * Corresponde a `my_reservas` en el backend.
 */
export const GET_MY_RESERVAS = gql`
  query GetMyReservas {
    myReservas {
      id
      codigo
      fechaSolicitud
      horaInicio
      horaFin
      motivo
      espacio {
        id
        nombre
      }
      estadoReserva {
        id
        nombre
        colorHex
      }
    }
  }
`;

export const GET_MY_MANAGED_SPACE_RESERVATIONS = gql`
  query GetMyManagedSpaceReservations {
    myManagedSpaceReservations {
      id
      codigo
      fechaSolicitud
      horaInicio
      horaFin
      motivo
      motivoRechazo
      fechaAprobacion
      usuario {
        id
        nombre
        apellido
        carrera
      }
      espacio {
        id
        nombre
        edificio {
          id
          nombre
        }
      }
      estadoReserva {
        id
        nombre
        colorHex
      }
      aprobadoPor {
        id
        nombre
      }
    }
  }
`;