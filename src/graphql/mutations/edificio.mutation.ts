import { gql } from '@apollo/client';

/**
 * Mutación para crear un nuevo edificio.
 * Corresponde a `CreateEdificioMutation` en el backend.
 */
export const CREATE_EDIFICIO_MUTATION = gql`
  mutation CreateEdificio(
    $codigo: String!
    $nombre: String!
    $descripcion: String
    $imagen: Upload
    $direccion: String
    $telefono: String
    $emailContacto: String
    $activo: Boolean
  ) {
    createEdificio(
      codigo: $codigo
      nombre: $nombre
      descripcion: $descripcion
      imagen: $imagen
      direccion: $direccion
      telefono: $telefono
      emailContacto: $emailContacto
      activo: $activo
    ) {
      edificio {
        id
        nombre
      }
      success
      message
    }
  }
`;

/**
 * Mutación para actualizar un edificio existente.
 * Corresponde a `UpdateEdificioMutation` en el backend.
 */
export const UPDATE_EDIFICIO_MUTATION = gql`
  mutation UpdateEdificio(
    $id: ID!
    $codigo: String
    $nombre: String
    $descripcion: String
    $imagen: Upload
    $direccion: String
    $telefono: String
    $emailContacto: String
    $activo: Boolean
  ) {
    updateEdificio(
      id: $id
      codigo: $codigo
      nombre: $nombre
      descripcion: $descripcion
      imagen: $imagen
      direccion: $direccion
      telefono: $telefono
      emailContacto: $emailContacto
      activo: $activo
    ) {
      success
      message
    }
  }
`;

/**
 * Mutación para eliminar un edificio.
 * Corresponde a `DeleteEdificioMutation` en el backend.
 */
export const DELETE_EDIFICIO_MUTATION = gql`
  mutation DeleteEdificio($id: ID!) {
    deleteEdificio(id: $id) {
      success
      message
    }
  }
`;