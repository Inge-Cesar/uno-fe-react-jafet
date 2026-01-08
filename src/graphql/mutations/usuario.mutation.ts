import { gql } from '@apollo/client';

/**
 * Mutación para registrar (crear) un nuevo usuario.
 * Corresponde a `RegisterUserMutation` en el backend.
 */
export const REGISTER_USER_MUTATION = gql`
  mutation RegisterUser(
    $nombre: String!
    $apellido: String!
    $correo: String!
    $cedulaIdentidad: String!
    $codigoInstitucional: String!
    $contrasena: String!
    $rolId: ID!
    $imagen: Upload
    $carrera: String
  ) {
    registerUser(
      nombre: $nombre
      apellido: $apellido
      correo: $correo
      cedulaIdentidad: $cedulaIdentidad
      codigoInstitucional: $codigoInstitucional
      contrasena: $contrasena
      rolId: $rolId
      imagen: $imagen
      carrera: $carrera
    ) {
      user {
        id
        nombre
        apellido
        correo
        carrera
      }
      success
      message
    }
  }
`;

/**
 * Mutación para actualizar un usuario existente.
 * Corresponde a `UpdateUserMutation` en el backend.
 */
export const UPDATE_USER_MUTATION = gql`
  mutation UpdateUser(
    $id: ID!
    $nombre: String
    $apellido: String
    $correo: String
    $cedulaIdentidad: String
    $codigoInstitucional: String
    $imagen: Upload,
    $rolId: ID
    $contrasena: String
    $carrera: String
  ) {
    updateUser(
      id: $id
      nombre: $nombre
      apellido: $apellido
      correo: $correo
      cedulaIdentidad: $cedulaIdentidad
      codigoInstitucional: $codigoInstitucional
      imagen: $imagen
      rolId: $rolId
      contrasena: $contrasena
      carrera: $carrera
    ) {
      success
      message
    }
  }
`;

/**
 * Mutación para eliminar un usuario.
 * Corresponde a `DeleteUserMutation` en el backend.
 */
export const DELETE_USER_MUTATION = gql`
  mutation DeleteUser($id: ID!) {
    deleteUser(id: $id) {
      success
      message
    }
  }
`;