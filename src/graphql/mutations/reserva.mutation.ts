import { gql } from '@apollo/client';

/**
 * Mutación para crear una nueva solicitud de reserva.
 * Corresponde a `CreateReservaMutation` en el backend.
 */
export const CREATE_RESERVA_MUTATION = gql`
  mutation CreateReserva(
    $espacioId: ID!
    $horaInicio: DateTime!
    $horaFin: DateTime!
    $motivo: String!
    $cantidadPersonas: Int!
  ) {
    createReserva(
      espacioId: $espacioId
      horaInicio: $horaInicio
      horaFin: $horaFin
      motivo: $motivo
      cantidadPersonas: $cantidadPersonas
    ) {
      reserva {
        id
        codigo
      }
      success
      message
    }
  }
`;

/**
 * Mutación para aprobar una solicitud de reserva.
 * Requiere ser admin o encargado del espacio.
 * Corresponde a `ApproveReservaMutation` en el backend.
 */
export const APPROVE_RESERVA_MUTATION = gql`
  mutation ApproveReserva($id: ID!) {
    approveReserva(id: $id) {
      reserva {
        id
        estadoReserva {
          id
          nombre
          colorHex
        }
      }
      success
      message
    }
  }
`;

/**
 * Mutación para rechazar una solicitud de reserva.
 * Requiere ser admin o encargado del espacio.
 * Corresponde a `RejectReservaMutation` en el backend.
 */
export const REJECT_RESERVA_MUTATION = gql`
  mutation RejectReserva($id: ID!, $motivoRechazo: String!) {
    rejectReserva(id: $id, motivoRechazo: $motivoRechazo) {
      reserva {
        id
        estadoReserva {
          id
          nombre
          colorHex
        }
      }
      success
      message
    }
  }
`;

/**
 * Mutación para cancelar una reserva (por el usuario o un admin).
 * Corresponde a `CancelReservaMutation` en el backend.
 */
export const CANCEL_RESERVA_MUTATION = gql`
  mutation CancelReserva($id: ID!) {
    cancelReserva(id: $id) {
      success
      message
    }
  }
`;

/**
 * Mutación para marcar inasistencia.
 * Requiere ser admin o encargado del espacio.
 */
export const MARK_RESERVA_INASISTENCIA_MUTATION = gql`
  mutation MarkReservaInasistencia($id: ID!, $motivo: String) {
    markReservaInasistencia(id: $id, motivo: $motivo) {
      reserva {
        id
        estadoReserva {
          id
          nombre
          colorHex
        }
      }
      success
      message
    }
  }
`;

/**
 * Mutación para vencer reservas antiguas automáticamente.
 * Debe ejecutarse al cargar la vista principal de reservas.
 */
export const EXPIRE_RESERVAS_MUTATION = gql`
  mutation ExpireReservas {
    expireReservas {
      success
      message
      count
    }
  }
`;