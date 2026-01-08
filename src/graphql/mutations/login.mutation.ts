import { gql } from '@apollo/client';

/**
 * Define la mutación de GraphQL para el inicio de sesión.
 * Se utilizan variables ($correo, $contrasena) para pasar los datos de forma segura.
 */
export const LOGIN_MUTATION = gql`
  mutation Login($correo: String!, $contrasena: String!) {
    login(correo: $correo, contrasena: $contrasena) {
      success
      token
      message
      user {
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
  }
`;