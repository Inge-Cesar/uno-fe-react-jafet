import { gql } from '@apollo/client';

/**
 * Mutación para crear un nuevo horario para un espacio.
 * Corresponde a `CreateHorarioEspacioMutation` en el backend.
 */
export const CREATE_HORARIO_ESPACIO_MUTATION = gql`
  mutation CreateHorarioEspacio(
    $espacioId: ID!
    $diaSemana: Int!
    $horarioInicio: Time!
    $horarioFin: Time!
    $activo: Boolean
  ) {
    createHorarioEspacio(
      espacioId: $espacioId
      diaSemana: $diaSemana
      horarioInicio: $horarioInicio
      horarioFin: $horarioFin
      activo: $activo
    ) {
      horario {
        id
      }
      success
      message
    }
  }
`;

/**
 * Mutación para actualizar un horario de espacio existente.
 * Corresponde a `UpdateHorarioEspacioMutation` en el backend.
 */
export const UPDATE_HORARIO_ESPACIO_MUTATION = gql`
  mutation UpdateHorarioEspacio(
    $id: ID!
    $diaSemana: Int
    $horarioInicio: Time
    $horarioFin: Time
    $activo: Boolean
  ) {
    updateHorarioEspacio(
      id: $id
      diaSemana: $diaSemana
      horarioInicio: $horarioInicio
      horarioFin: $horarioFin
      activo: $activo
    ) {
      horario {
        id
      }
      success
      message
    }
  }
`;

/**
 * Mutación para eliminar un horario de espacio.
 * Corresponde a `DeleteHorarioEspacioMutation` en el backend.
 */
export const DELETE_HORARIO_ESPACIO_MUTATION = gql`
  mutation DeleteHorarioEspacio($id: ID!) {
    deleteHorarioEspacio(id: $id) {
      success
      message
    }
  }
`;