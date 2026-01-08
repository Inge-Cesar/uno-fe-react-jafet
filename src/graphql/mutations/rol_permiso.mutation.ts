import { gql } from '@apollo/client';

/**
 * Mutación para asignar un permiso a un rol.
 * Corresponde a `AssignPermisoToRolMutation` en el backend.
 */
export const ASSIGN_PERMISO_TO_ROL_MUTATION = gql`
  mutation AssignPermisoToRol($rolId: ID!, $permisoId: ID!) {
    assignPermisoToRol(rolId: $rolId, permisoId: $permisoId) {
      success
      message
    }
  }
`;

/**
 * Mutación para revocar un permiso de un rol.
 * Corresponde a `RevokePermisoFromRolMutation` en el backend.
 */
export const REVOKE_PERMISO_FROM_ROL_MUTATION = gql`
  mutation RevokePermisoFromRol($rolId: ID!, $permisoId: ID!) {
    revokePermisoFromRol(rolId: $rolId, permisoId: $permisoId) {
      success
      message
    }
  }
`;