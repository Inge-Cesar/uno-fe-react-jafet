import { gql } from '@apollo/client';

/**
 * Mutación para crear un nuevo espacio.
 * Corresponde a `CreateEspacioMutation` en el backend.
 */
export const CREATE_ESPACIO_MUTATION = gql`
  mutation CreateEspacio(
    $edificioId: ID!
    $tipoEspacioId: ID!
    $nombre: String!
    $codigo: String!
    $descripcion: String
    $imagen: Upload
    $capacidad: Int!
    $piso: String!
    $horarioInicio: Time!
    $horarioFin: Time!
    $anticipacionMinDias: Int
    $activo: Boolean
  ) {
    createEspacio(
      edificioId: $edificioId
      tipoEspacioId: $tipoEspacioId
      nombre: $nombre
      codigo: $codigo
      descripcion: $descripcion
      imagen: $imagen
      capacidad: $capacidad
      piso: $piso
      horarioInicio: $horarioInicio
      horarioFin: $horarioFin
      anticipacionMinDias: $anticipacionMinDias
      activo: $activo
    ) {
      espacio {
        id
        nombre
      }
      success
      message
    }
  }
`;

/**
 * Mutación para actualizar un espacio existente.
 * Corresponde a `UpdateEspacioMutation` en el backend.
 */
export const UPDATE_ESPACIO_MUTATION = gql`
  mutation UpdateEspacio(
    $id: ID!
    $edificioId: ID
    $tipoEspacioId: ID
    $nombre: String
    $codigo: String
    $descripcion: String
    $imagen: Upload
    $capacidad: Int
    $piso: String
    $horarioInicio: Time
    $horarioFin: Time
    $anticipacionMinDias: Int
    $activo: Boolean
  ) {
    updateEspacio(
      id: $id
      edificioId: $edificioId
      tipoEspacioId: $tipoEspacioId
      nombre: $nombre
      codigo: $codigo
      descripcion: $descripcion
      imagen: $imagen
      capacidad: $capacidad
      piso: $piso
      horarioInicio: $horarioInicio
      horarioFin: $horarioFin
      anticipacionMinDias: $anticipacionMinDias
      activo: $activo
    ) {
      success
      message
    }
  }
`;

/**
 * Mutación para eliminar un espacio.
 * Corresponde a `DeleteEspacioMutation` en el backend.
 */
export const DELETE_ESPACIO_MUTATION = gql`
  mutation DeleteEspacio($id: ID!) {
    deleteEspacio(id: $id) {
      success
      message
    }
  }
`;