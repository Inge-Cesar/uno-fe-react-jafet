import { useMutation } from '@apollo/client/react';
import { ASIGNACION_MASIVA_RESERVAS } from '../graphql/mutations/asignacionMasiva.mutation';
import type { ReservaInputType, AsignacionMasivaReservasResponse } from '../types/asignacionMasiva.types';

interface AsignacionMasivaVariables {
  reservas: ReservaInputType[];
  autoAprobar?: boolean;
}

interface AsignacionMasivaData {
  asignacionMasivaReservas: AsignacionMasivaReservasResponse;
}

export const useAsignacionMasiva = () => {
  const [asignarReservasMutation, { loading, error, data }] = useMutation<
    AsignacionMasivaData,
    AsignacionMasivaVariables
  >(ASIGNACION_MASIVA_RESERVAS);

  const ejecutarAsignacion = async (
    reservas: ReservaInputType[],
    autoAprobar: boolean = true
  ): Promise<AsignacionMasivaReservasResponse> => {
    try {
      const result = await asignarReservasMutation({
        variables: {
          reservas,
          autoAprobar,
        },
      });

      if (!result.data) {
        throw new Error('No se recibió respuesta del servidor');
      }

      return result.data.asignacionMasivaReservas;
    } catch (err) {
      console.error('Error en asignación masiva:', err);
      throw err;
    }
  };

  return {
    ejecutarAsignacion,
    loading,
    error,
    resultado: data?.asignacionMasivaReservas,
  };
};
