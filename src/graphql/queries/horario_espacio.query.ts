import { gql } from '@apollo/client';

/**
 * Query para obtener todos los horarios de espacio.
 * Permite un filtro opcional por `espacioId`.
 * Corresponde a la query `all_horarios_espacio` del backend.
 */
export const GET_ALL_HORARIOS_ESPACIO = gql`
  query GetAllHorariosEspacio($espacioId: ID) {
    allHorariosEspacio(espacioId: $espacioId) {
      id
      diaSemana
      diaSemanaDisplay
      horarioInicio
      horarioFin
      activo
      espacio {
        id
        nombre
      }
    }
  }
`;

/**
 * Query para obtener un horario de espacio específico por su ID.
 * Corresponde a la query `horario_espacio_by_id` del backend.
 */
export const GET_HORARIO_ESPACIO_BY_ID = gql`
  query GetHorarioEspacioById($id: ID!) {
    horarioEspacioById(id: $id) {
      id
      diaSemana
      horarioInicio
      horarioFin
      activo
      espacio {
        id
      }
    }
  }
`;