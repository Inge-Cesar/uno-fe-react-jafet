import { gql } from '@apollo/client';

/**
 * Mutación para crear un nuevo estado de incidente.
 * Corresponde a `CreateEstadoIncidenteMutation` en el backend.
 */
export const CREATE_ESTADO_INCIDENTE_MUTATION = gql`
  mutation CreateEstadoIncidente($nombre: String!, $descripcion: String, $colorHex: String!) {
    createEstadoIncidente(nombre: $nombre, descripcion: $descripcion, colorHex: $colorHex) {
      success
      message
      estadoIncidente {
        id
        nombre
        descripcion
        colorHex
      }
    }
  }
`;

/**
 * Mutación para actualizar un estado de incidente existente.
 * Corresponde a `UpdateEstadoIncidenteMutation` en el backend.
 */
export const UPDATE_ESTADO_INCIDENTE_MUTATION = gql`
  mutation UpdateEstadoIncidente($id: ID!, $nombre: String, $descripcion: String, $colorHex: String) {
    updateEstadoIncidente(id: $id, nombre: $nombre, descripcion: $descripcion, colorHex: $colorHex) {
      success
      message
      estadoIncidente {
        id
        nombre
        descripcion
        colorHex

      }
    }
  }
`;

/**
 * Mutación para eliminar un estado de incidente.
 * Corresponde a `DeleteEstadoIncidenteMutation` en el backend.
 */
export const DELETE_ESTADO_INCIDENTE_MUTATION = gql`
  mutation DeleteEstadoIncidente($id: ID!) {
    deleteEstadoIncidente(id: $id) {
      success
      message
    }
  }
`;
