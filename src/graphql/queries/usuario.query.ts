import { gql } from '@apollo/client';

/**
 * Query para obtener los datos del usuario actualmente autenticado.
 * Corresponde a la query `me` del backend.
 */
export const GET_ME = gql`
  query GetMe {
    me {
      id
      nombre
      apellido
      correo
      imagen
      rol {
        id
        nombre
        permisos {
          id
          nombre
          codename
        }
      }
    }
  }
`;

/**
 * Query para obtener todos los usuarios del sistema.
 * Corresponde a la query `all_users` del backend.
 */
export const GET_ALL_USERS = gql`
  query GetAllUsers {
    allUsers {
      id
      nombre
      apellido
      correo
      cedulaIdentidad
      codigoInstitucional
      imagen
      rol {
        id
        nombre
      }
      carrera
    }
  }
`;

/**
 * Query para obtener un usuario específico por su ID.
 * Corresponde a la query `user_by_id` del backend.
 */
export const GET_USER_BY_ID = gql`
  query GetUserById($id: ID!) {
    userById(id: $id) {
      id
      nombre
      apellido
      correo
      cedulaIdentidad
      codigoInstitucional
      imagen
      rol {
        id
        nombre
      }
    }
  }
`;