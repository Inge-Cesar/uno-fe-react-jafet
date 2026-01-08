import { gql } from '@apollo/client';

export const ASIGNACION_MASIVA_RESERVAS = gql`
  mutation AsignacionMasivaReservas(
    $reservas: [ReservaInputType!]!
    $autoAprobar: Boolean
  ) {
    asignacionMasivaReservas(
      reservas: $reservas
      autoAprobar: $autoAprobar
    ) {
      success
      message
      totalCreadas
      totalErrores
      errores
      reservasCreadas {
        id
        codigo
        horaInicio
        horaFin
        motivo
        cantidadPersonas
        usuario {
          id
          nombre
          apellido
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
  }
`;
