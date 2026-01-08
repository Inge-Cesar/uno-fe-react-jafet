import { gql } from '@apollo/client';

export const GET_REPORTE_RESERVAS = gql`
  query GetReporteReservas($startDate: String!, $endDate: String!, $espacioId: ID, $estadoId: ID) {
    reporteReservas(startDate: $startDate, endDate: $endDate, espacioId: $espacioId, estadoId: $estadoId) {
      id
      codigo
      fechaSolicitud
      fechaSolicitudFormateada
      horaInicio
      fechaInicioFormateada
      horaFin
      fechaFinFormateada
      cantidadPersonas
      motivo
      usuario {
        id
        nombre
        apellido
        correo
      }
      espacio {
        id
        nombre
        codigo
      }
      estadoReserva {
        id
        nombre
      }
    }
  }
`;

export const GET_REPORTE_INCIDENTES = gql`
  query GetReporteIncidentes($startDate: String!, $endDate: String!, $espacioId: ID, $severidad: String, $estadoId: ID) {
    reporteIncidentes(startDate: $startDate, endDate: $endDate, espacioId: $espacioId, severidad: $severidad, estadoId: $estadoId) {
      id
      descripcion
      fechaReporte
      fechaReporteFormateada
      severidad
      responsabilidad
      costoEstimado
      reserva {
        codigo
        espacio {
          nombre
        }
      }
      reportadoPor {
        nombre
        apellido
      }
      estadoIncidente {
        nombre
      }
    }
  }
`;

export const GET_REPORTE_OCUPACION = gql`
  query GetReporteOcupacion($startDate: String!, $endDate: String!, $espacioId: ID, $tipoEspacioId: ID) {
    reporteOcupacionEspacios(startDate: $startDate, endDate: $endDate, espacioId: $espacioId, tipoEspacioId: $tipoEspacioId) {
      id
      nombre
      ubicacion
      totalReservas
    }
  }
`;

export const GET_REPORTE_BLOQUEOS = gql`
  query GetReporteBloqueos($startDate: String!, $endDate: String!, $espacioId: ID, $tipoBloqueo: String) {
    reporteBloqueos(startDate: $startDate, endDate: $endDate, espacioId: $espacioId, tipoBloqueo: $tipoBloqueo) {
      id
      espacio {
        nombre
      }
      fechaInicio
      fechaInicioFormateada
      fechaFin
      fechaFinFormateada
      motivo
      tipoBloqueo
      activo
      creadoPor {
        nombre
      }
    }
  }
`;
