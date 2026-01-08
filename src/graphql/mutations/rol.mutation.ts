import { gql } from '@apollo/client';

/**
 * Mutación para crear un nuevo rol.
 * Corresponde a `CreateRolMutation` en el backend.
 */
export const CREATE_ROL_MUTATION = gql`
  mutation CreateRol($nombre: String!, $descripcion: String) {
    createRol(nombre: $nombre, descripcion: $descripcion) {
      success
      message
      rol {
        id
        nombre
        descripcion
      }
    }
  }
`;

/**
 * Mutación para actualizar un rol existente.
 * Corresponde a `UpdateRolMutation` en el backend.
 */
export const UPDATE_ROL_MUTATION = gql`
  mutation UpdateRol($id: ID!, $nombre: String, $descripcion: String) {
    updateRol(id: $id, nombre: $nombre, descripcion: $descripcion) {
      success
      message
      rol {
        id
        nombre
        descripcion
      }
    }
  }
`;

/**
 * Mutación para eliminar un rol.
 * Corresponde a `DeleteRolMutation` en el backend.
 */
export const DELETE_ROL_MUTATION = gql`
  mutation DeleteRol($id: ID!) {
    deleteRol(id: $id) {
      success
      message
    }
  }
`;