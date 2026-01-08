import { gql } from '@apollo/client';

/**
 * Mutación para crear un nuevo bloqueo de espacio.
 * Corresponde a `CreateBloqueoEspacioMutation` en el backend.
 */
export const CREATE_BLOQUEO_ESPACIO_MUTATION = gql`
  mutation CreateBloqueoEspacio(
    $espacioId: ID!
    $fechaInicio: DateTime!
    $fechaFin: DateTime!
    $motivo: String!
    $tipoBloqueo: String!
    $activo: Boolean
  ) {
    createBloqueoEspacio(
      espacioId: $espacioId
      fechaInicio: $fechaInicio
      fechaFin: $fechaFin
      motivo: $motivo
      tipoBloqueo: $tipoBloqueo
      activo: $activo
    ) {
      bloqueo {
        id
      }
      success
      message
    }
  }
`;

/**
 * Mutación para actualizar un bloqueo de espacio existente.
 * Corresponde a `UpdateBloqueoEspacioMutation` en el backend.
 */
export const UPDATE_BLOQUEO_ESPACIO_MUTATION = gql`
  mutation UpdateBloqueoEspacio(
    $id: ID!
    $fechaInicio: DateTime
    $fechaFin: DateTime
    $motivo: String
    $tipoBloqueo: String
    $activo: Boolean
  ) {
    updateBloqueoEspacio(
      id: $id
      fechaInicio: $fechaInicio
      fechaFin: $fechaFin
      motivo: $motivo
      tipoBloqueo: $tipoBloqueo
      activo: $activo
    ) {
      success
      message
    }
  }
`;

/**
 * Mutación para eliminar un bloqueo de espacio.
 * Corresponde a `DeleteBloqueoEspacioMutation` en el backend.
 */
export const DELETE_BLOQUEO_ESPACIO_MUTATION = gql`
  mutation DeleteBloqueoEspacio($id: ID!) {
    deleteBloqueoEspacio(id: $id) {
      success
      message
    }
  }
`;