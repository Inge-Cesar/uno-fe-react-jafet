import { gql } from '@apollo/client';

export const CREATE_INCIDENTE_MUTATION = gql`
  mutation CreateIncidente(
    $reservaCodigo: String!,
    $descripcion: String!,
    $responsabilidad: String!,
    $estadoIncidenteId: ID!,
    $severidad: String!,
    $costoEstimado: Float,
    $accionesTomadas: String,
    $observaciones: String
  ) {
    createIncidente(
      reservaCodigo: $reservaCodigo,
      descripcion: $descripcion,
      responsabilidad: $responsabilidad,
      estadoIncidenteId: $estadoIncidenteId,
      severidad: $severidad,
      costoEstimado: $costoEstimado,
      accionesTomadas: $accionesTomadas,
      observaciones: $observaciones
    ) {
      success
      message
      incidente {
        id
      }
    }
  }
`;

export const UPDATE_INCIDENTE_MUTATION = gql`
  mutation UpdateIncidente(
    $id: ID!,
    $descripcion: String,
    $responsabilidad: String,
    $estadoIncidenteId: ID,
    $severidad: String,
    $costoEstimado: Float,
    $resueltoPorId: ID,
    $accionesTomadas: String,
    $observaciones: String,
    $fechaCierre: String
  ) {
    updateIncidente(
      id: $id,
      descripcion: $descripcion,
      responsabilidad: $responsabilidad,
      estadoIncidenteId: $estadoIncidenteId,
      severidad: $severidad,
      costoEstimado: $costoEstimado,
      resueltoPorId: $resueltoPorId,
      accionesTomadas: $accionesTomadas,
      observaciones: $observaciones,
      fechaCierre: $fechaCierre
    ) {
      success
      message
      incidente {
        id
      }
    }
  }
`;

export const DELETE_INCIDENTE_MUTATION = gql`
  mutation DeleteIncidente($id: ID!) {
    deleteIncidente(id: $id) {
      success
      message
    }
  }
`;
