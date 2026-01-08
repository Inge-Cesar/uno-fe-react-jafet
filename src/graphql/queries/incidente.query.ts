import { gql } from '@apollo/client';

export const GET_ALL_INCIDENTES = gql`
  query GetAllIncidentes {
    allIncidentes {
      id
      descripcion
      fechaReporte
      responsabilidad
      severidad
      costoEstimado
      fechaCierre
      accionesTomadas
      observaciones
      reserva {
        id
        # Agrega más campos de reserva si es necesario para mostrar en la lista
      }
      estadoIncidente {
        id
        nombre
        colorHex
      }
      reportadoPor {
        id
        username
      }
      resueltoPor {
        id
        username
      }
    }
  }
`;

export const GET_INCIDENTE_BY_ID = gql`
  query GetIncidenteById($id: ID!) {
    incidenteById(id: $id) {
      id
      descripcion
      fechaReporte
      responsabilidad
      severidad
      costoEstimado
      fechaCierre
      accionesTomadas
      observaciones
      reserva {
        id
      }
      estadoIncidente {
        id
        nombre
        colorHex
      }
      reportadoPor {
        id
        username
      }
      resueltoPor {
        id
        username
      }
    }
  }
`;
