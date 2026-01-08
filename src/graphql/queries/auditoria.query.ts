import { gql } from '@apollo/client';

export const GET_ALL_AUDITORIAS = gql`
  query GetAllAuditorias(
    $usuarioId: ID
    $accion: String
    $tablaAfectada: String
    $registroId: Int
    $fechaInicio: String
    $fechaFin: String
    $search: String
    $limit: Int
    $offset: Int
  ) {
    allAuditorias(
      usuarioId: $usuarioId
      accion: $accion
      tablaAfectada: $tablaAfectada
      registroId: $registroId
      fechaInicio: $fechaInicio
      fechaFin: $fechaFin
      search: $search
      limit: $limit
      offset: $offset
    ) {
      id
      usuario {
        id
        username
        nombre
        apellido
      }
      accion
      tablaAfectada
      registroId
      fecha
      datos
    }
  }
`;
