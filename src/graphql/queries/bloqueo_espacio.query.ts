import { gql } from '@apollo/client';

/**
 * Query para obtener todos los bloqueos de espacio.
 * Permite un filtro opcional por `espacioId`.
 * Corresponde a la query `all_bloqueos_espacio` del backend.
 */
export const GET_ALL_BLOQUEOS_ESPACIO = gql`
  query GetAllBloqueosEspacio($espacioId: ID) {
    allBloqueosEspacio(espacioId: $espacioId) {
      id
      fechaInicio
      fechaFin
      motivo
      tipoBloqueo
      activo
      espacio {
        id
        nombre
        codigo
        edificio {
          id
          nombre
        }
      }
      creadoPor {
        id
        nombre
        apellido
      }
    }
  }
`;

/**
 * Query para obtener un bloqueo de espacio específico por su ID.
 * Corresponde a la query `bloqueo_espacio_by_id` del backend.
 */
export const GET_BLOQUEO_ESPACIO_BY_ID = gql`
  query GetBloqueoEspacioById($id: ID!) {
    bloqueoEspacioById(id: $id) {
      id
      # ... puedes añadir todos los campos que necesites aquí
    }
  }
`;