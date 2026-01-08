import { gql } from '@apollo/client';

/**
 * Query para obtener todas las asignaciones de encargados a espacios.
 * Corresponde a `all_encargados_espacio` en el backend.
 */
export const GET_ALL_ENCARGADOS_ESPACIO = gql`
  query GetAllEncargadosEspacio {
    allEncargadosEspacio {
      id
      usuario {
        id
        nombre
        apellido
        carrera
      }
      espacio {
        id
        nombre
        edificio {
          id
          nombre
        }
      }
    }
  }
`;

/**
 * Query para obtener los usuarios encargados de un espacio específico.
 * Corresponde a `encargados_by_espacio` en el backend.
 */
export const GET_ENCARGADOS_BY_ESPACIO = gql`
  query GetEncargadosByEspacio($espacioId: ID!) {
    encargadosByEspacio(espacioId: $espacioId) {
      id
      nombre
      apellido
    }
  }
`;

/**
 * Query para obtener los espacios asignados a un usuario encargado.
 * Corresponde a `espacios_by_encargado` en el backend.
 */
export const GET_ESPACIOS_BY_ENCARGADO = gql`
  query GetEspaciosByEncargado($usuarioId: ID!) {
    espaciosByEncargado(usuarioId: $usuarioId) {
      id
      nombre
      codigo
    }
  }
`;