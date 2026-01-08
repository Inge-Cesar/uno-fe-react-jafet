import { gql } from '@apollo/client';

/**
 * Mutación para asignar un usuario como encargado a un espacio.
 * Corresponde a `AssignEncargadoToEspacioMutation` en el backend.
 */
export const ASSIGN_ENCARGADO_TO_ESPACIO_MUTATION = gql`
  mutation AssignEncargadoToEspacio($usuarioId: ID!, $espacioId: ID!) {
    assignEncargadoToEspacio(usuarioId: $usuarioId, espacioId: $espacioId) {
      encargadoEspacio {
        id
        usuario {
          id
          nombre
        }
        espacio {
          id
          nombre
        }
      }
      success
      message
    }
  }
`;

/**
 * Mutación para revocar la asignación de un encargado de un espacio.
 * Corresponde a `RevokeEncargadoFromEspacioMutation` en el backend.
 * Se elimina por el ID de la relación EncargadoEspacio.
 */
export const REVOKE_ENCARGADO_FROM_ESPACIO_MUTATION = gql`
  mutation RevokeEncargadoFromEspacio($id: ID!) {
    revokeEncargadoFromEspacio(id: $id) {
      success
      message
    }
  }
`;