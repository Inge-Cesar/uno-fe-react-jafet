import { gql } from '@apollo/client';

/**
 * Query para obtener todos los estados de incidente.
 * Corresponde a `resolve_all_estados_incidente` en el backend.
 */
export const GET_ALL_ESTADOS_INCIDENTE = gql`
  query GetAllEstadosIncidente {
    allEstadosIncidente {
      id
      nombre
      descripcion
      colorHex

    }
  }
`;

/**
 * Query para obtener un estado de incidente específico por su ID.
 * Corresponde a `resolve_estado_incidente_by_id` en el backend.
 */
export const GET_ESTADO_INCIDENTE_BY_ID = gql`
  query GetEstadoIncidenteById($id: ID!) {
    estadoIncidenteById(id: $id) {
      id
      nombre
      descripcion
      colorHex

    }
  }
`;
