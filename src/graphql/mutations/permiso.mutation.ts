import { gql } from '@apollo/client';

/**
 * Mutación para crear un nuevo permiso.
 * Corresponde a `CreatePermisoMutation` en el backend.
 */
export const CREATE_PERMISO_MUTATION = gql`
  mutation CreatePermiso($nombre: String!, $codigo: String!, $descripcion: String) {
    createPermiso(nombre: $nombre, codigo: $codigo, descripcion: $descripcion) {
      permiso {
        id
        nombre
        codigo
        descripcion
      }
      success
      message
    }
  }
`;

/**
 * Mutación para actualizar un permiso existente.
 * Corresponde a `UpdatePermisoMutation` en el backend.
 */
export const UPDATE_PERMISO_MUTATION = gql`
  mutation UpdatePermiso($id: ID!, $nombre: String, $codigo: String, $descripcion: String) {
    updatePermiso(id: $id, nombre: $nombre, codigo: $codigo, descripcion: $descripcion) {
      permiso {
        id
        nombre
        codigo
        descripcion
      }
      success
      message
    }
  }
`;

/**
 * Mutación para eliminar un permiso.
 * Corresponde a `DeletePermisoMutation` en el backend.
 */
export const DELETE_PERMISO_MUTATION = gql`
  mutation DeletePermiso($id: ID!) {
    deletePermiso(id: $id) {
      success
      message
    }
  }
`;