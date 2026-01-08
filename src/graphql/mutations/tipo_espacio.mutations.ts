import { gql } from '@apollo/client';

/**
 * Mutación para crear un nuevo tipo de espacio.
 * Corresponde a `CreateTipoEspacioMutation` en el backend.
 */
export const CREATE_TIPO_ESPACIO_MUTATION = gql`
  mutation CreateTipoEspacio($nombre: String!, $descripcion: String) {
    createTipoEspacio(nombre: $nombre, descripcion: $descripcion) {
      tipoEspacio {
        id
        nombre
        descripcion
      }
      success
      message
    }
  }
`;

/**
 * Mutación para actualizar un tipo de espacio existente.
 * Corresponde a `UpdateTipoEspacioMutation` en el backend.
 */
export const UPDATE_TIPO_ESPACIO_MUTATION = gql`
  mutation UpdateTipoEspacio($id: ID!, $nombre: String, $descripcion: String) {
    updateTipoEspacio(id: $id, nombre: $nombre, descripcion: $descripcion) {
      tipoEspacio {
        id
        nombre
        descripcion
      }
      success
      message
    }
  }
`;

/**
 * Mutación para eliminar un tipo de espacio.
 * Corresponde a `DeleteTipoEspacioMutation` en el backend.
 */
export const DELETE_TIPO_ESPACIO_MUTATION = gql`
  mutation DeleteTipoEspacio($id: ID!) {
    deleteTipoEspacio(id: $id) {
      success
      message
    }
  }
`;