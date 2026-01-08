import { gql } from '@apollo/client';

/**
 * Query para obtener todos los edificios.
 * Corresponde a la query `all_edificios` del backend.
 */
export const GET_ALL_EDIFICIOS = gql`
  query GetAllEdificios {
    allEdificios {
      id
      codigo
      nombre
      descripcion
      imagen
      direccion
      telefono
      emailContacto
      activo
    }
  }
`;

/**
 * Query para obtener un edificio específico por su ID.
 * Corresponde a la query `edificio_by_id` del backend.
 */
export const GET_EDIFICIO_BY_ID = gql`
  query GetEdificioById($id: ID!) {
    edificioById(id: $id) {
      id
      codigo
      nombre
      descripcion
      imagen
      direccion
      telefono
      emailContacto
      activo
    }
  }
`;