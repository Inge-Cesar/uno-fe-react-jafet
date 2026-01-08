import { gql } from '@apollo/client';

/**
 * Query para obtener todos los roles.
 * Corresponde a `resolve_all_roles` en el backend.
 */
export const GET_ALL_ROLES = gql`
  query GetAllRoles {
    allRoles {
      id
      nombre
      descripcion
    }
  }
`;

/**
 * Query para obtener un rol específico por su ID.
 * Corresponde a `resolve_rol_by_id` en el backend.
 */
export const GET_ROL_BY_ID = gql`
  query GetRolById($id: ID!) {
    rolById(id: $id) {
      id
      nombre
      descripcion
    }
  }
`;