import { gql } from '@apollo/client';

/**
 * Mutación para crear un nuevo estado de reserva.
 * Corresponde a `CreateEstadoReservaMutation` en el backend.
 */
export const CREATE_ESTADO_RESERVA_MUTATION = gql`
  mutation CreateEstadoReserva(
    $nombre: String!
    $descripcion: String
    $colorHex: String!
  ) {
    createEstadoReserva(
      nombre: $nombre
      descripcion: $descripcion
      colorHex: $colorHex
    ) {
      estadoReserva {
        id
        nombre
      }
      success
      message
    }
  }
`;

/**
 * Mutación para actualizar un estado de reserva existente.
 * Corresponde a `UpdateEstadoReservaMutation` en el backend.
 */
export const UPDATE_ESTADO_RESERVA_MUTATION = gql`
  mutation UpdateEstadoReserva(
    $id: ID!
    $nombre: String
    $descripcion: String
    $colorHex: String
  ) {
    updateEstadoReserva(
      id: $id
      nombre: $nombre
      descripcion: $descripcion
      colorHex: $colorHex
    ) {
      estadoReserva {
        id
      }
      success
      message
    }
  }
`;

/**
 * Mutación para eliminar un estado de reserva.
 * Corresponde a `DeleteEstadoReservaMutation` en el backend.
 */
export const DELETE_ESTADO_RESERVA_MUTATION = gql`
  mutation DeleteEstadoReserva($id: ID!) {
    deleteEstadoReserva(id: $id) {
      success
      message
    }
  }
`;