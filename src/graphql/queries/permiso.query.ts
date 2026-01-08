import { gql } from '@apollo/client';

/**
 * Query para obtener todos los permisos del sistema.
 * Corresponde a la query `all_permisos` del backend.
 */
export const GET_ALL_PERMISOS = gql`
  query GetAllPermisos {
    allPermisos {
      id
      nombre
      codigo
      descripcion
    }
  }
`;