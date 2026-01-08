import { format, addDays, getDay } from 'date-fns';
import type { CargaHoraria, ReservaInputType, ConfiguracionSemestre } from '../../../../types/asignacionMasiva.types';

/**
 * Genera todas las reservas de un semestre basándose en una carga horaria
 * @param carga - Patrón de carga horaria semanal
 * @param config - Configuración del semestre (fechas inicio y fin)
 * @returns Array de reservas a crear
 */
export const generarReservasSemestre = (
  carga: CargaHoraria,
  config: ConfiguracionSemestre
): ReservaInputType[] => {
  const reservas: ReservaInputType[] = [];
  const fechaInicio = new Date(config.fechaInicio);
  const fechaFin = new Date(config.fechaFin);

  let fechaActual = new Date(fechaInicio);

  while (fechaActual <= fechaFin) {
    // getDay() retorna: 0=Domingo, 1=Lunes, ..., 6=Sábado
    // Convertir a formato backend: 0=Lunes, 1=Martes, ..., 6=Domingo
    const jsDay = getDay(fechaActual);
    const backendDay = jsDay === 0 ? 6 : jsDay - 1;

    if (backendDay === carga.diaSemana) {
      const fechaStr = format(fechaActual, 'yyyy-MM-dd');

      reservas.push({
        usuarioId: carga.docenteId,
        espacioId: carga.espacioId,
        horaInicio: `${fechaStr}T${carga.horaInicio}:00-04:00`,
        horaFin: `${fechaStr}T${carga.horaFin}:00-04:00`,
        motivo: carga.materia,
        cantidadPersonas: carga.cantidadPersonas,
      });
    }

    fechaActual = addDays(fechaActual, 1);
  }

  return reservas;
};

/**
 * Calcula el total de reservas que se generarán para todas las cargas
 * @param cargas - Array de cargas horarias
 * @param config - Configuración del semestre
 * @returns Número total de reservas
 */
export const calcularTotalReservas = (
  cargas: CargaHoraria[],
  config: ConfiguracionSemestre
): number => {
  return cargas.reduce((total, carga) => {
    const reservas = generarReservasSemestre(carga, config);
    return total + reservas.length;
  }, 0);
};

/**
 * Calcula cuántas reservas se generarán para una carga específica
 * @param carga - Carga horaria
 * @param config - Configuración del semestre
 * @returns Número de reservas para esta carga
 */
export const calcularReservasPorCarga = (
  carga: CargaHoraria,
  config: ConfiguracionSemestre
): number => {
  return generarReservasSemestre(carga, config).length;
};

/**
 * Genera todas las reservas para todas las cargas
 * @param cargas - Array de cargas horarias
 * @param config - Configuración del semestre
 * @returns Array completo de reservas a crear
 */
export const generarTodasLasReservas = (
  cargas: CargaHoraria[],
  config: ConfiguracionSemestre
): ReservaInputType[] => {
  return cargas.flatMap((carga) => generarReservasSemestre(carga, config));
};

/**
 * Obtiene el nombre del día de la semana
 * @param diaSemana - Número del día (0=Lunes, ..., 6=Domingo)
 * @returns Nombre del día
 */
export const getDiaSemanaDisplay = (diaSemana: number): string => {
  const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  return dias[diaSemana] || '';
};
