import { gql } from '@apollo/client';

/**
 * Query para obtener todos los espacios.
 * Permite un filtro opcional por `edificioId`.
 * Corresponde a la query `all_espacios` del backend.
 */
export const GET_ALL_ESPACIOS = gql`
  query GetAllEspacios($edificioId: ID) {
    allEspacios(edificioId: $edificioId) {
      id
      nombre
      codigo
      descripcion
      imagen
      capacidad
      piso
      horarioInicio
      horarioFin
      anticipacionMinDias
      activo
      edificio {
        id
        nombre
      }
      tipoEspacio {
        id
        nombre
      }
    }
  }
`;

/**
 * Query para obtener un espacio específico por su ID.
 * Corresponde a la query `espacio_by_id` del backend.
 */
export const GET_ESPACIO_BY_ID = gql`
  query GetEspacioById($id: ID!) {
    espacioById(id: $id) {
      id
      nombre
      codigo
      # ... puedes añadir todos los campos que necesites aquí
    }
  }
`;