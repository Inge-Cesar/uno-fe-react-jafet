import { gql } from '@apollo/client';

/**
 * Query para obtener todos los estados de reserva.
 * Corresponde a `all_estados_reserva` en el backend.
 */
export const GET_ALL_ESTADOS_RESERVA = gql`
  query GetAllEstadosReserva {
    allEstadosReserva {
      id
      nombre
      descripcion
      colorHex
    }
  }
`;

/**
 * Query para obtener un estado de reserva específico por su ID.
 * Corresponde a `estado_reserva_by_id` en el backend.
 */
export const GET_ESTADO_RESERVA_BY_ID = gql`
  query GetEstadoReservaById($id: ID!) {
    estadoReservaById(id: $id) {
      id
      nombre
      descripcion
      colorHex
    }
  }
`;