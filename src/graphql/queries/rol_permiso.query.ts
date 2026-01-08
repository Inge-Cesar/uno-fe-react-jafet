import { gql } from '@apollo/client';

/**
 * Query para obtener todos los permisos asignados a un rol específico.
 * Corresponde a la query `permisos_by_rol` del backend.
 */
export const GET_PERMISOS_BY_ROL = gql`
  query GetPermisosByRol($rolId: ID!) {
    permisosByRol(rolId: $rolId) {
      id
      nombre
      codigo
    }
  }
`;