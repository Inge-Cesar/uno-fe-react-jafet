import { gql } from '@apollo/client';

/**
 * Query para obtener todos los tipos de espacio.
 * Corresponde a la query `all_tipos_espacio` del backend.
 */
export const GET_ALL_TIPOS_ESPACIO = gql`
  query GetAllTiposEspacio {
    allTiposEspacio {
      id
      nombre
      descripcion
    }
  }
`;

/**
 * Query para obtener un tipo de espacio específico por su ID.
 * Corresponde a la query `tipo_espacio_by_id` del backend.
 */
export const GET_TIPO_ESPACIO_BY_ID = gql`
  query GetTipoEspacioById($id: ID!) {
    tipoEspacioById(id: $id) {
      id
      nombre
      descripcion
    }
  }
`;