// Tipos para Asignación Masiva de Reservas

export interface ReservaInputType {
  usuarioId: string;
  espacioId: string;
  horaInicio: string; // ISO 8601 DateTime
  horaFin: string; // ISO 8601 DateTime
  motivo: string;
  cantidadPersonas: number;
}

export interface ReservaCreada {
  id: string;
  codigo: string;
  horaInicio: string;
  horaFin: string;
  motivo: string;
  cantidadPersonas: number;
  usuario: {
    id: string;
    nombre: string;
    apellido: string;
  };
  espacio: {
    id: string;
    nombre: string;
    codigo: string;
  };
  estadoReserva: {
    id: string;
    nombre: string;
  };
}

export interface AsignacionMasivaReservasResponse {
  success: boolean;
  message: string;
  totalCreadas: number;
  totalErrores: number;
  errores: string[];
  reservasCreadas: ReservaCreada[];
}

export interface CargaHoraria {
  id: string; // ID temporal para la UI
  docenteId: string;
  docenteNombre: string;
  espacioId: string;
  espacioNombre: string;
  diaSemana: number; // 0=Lunes, 1=Martes, ..., 6=Domingo
  diaSemanaDisplay: string; // "Lunes", "Martes", etc.
  horaInicio: string; // HH:mm
  horaFin: string; // HH:mm
  materia: string;
  cantidadPersonas: number;
}

export interface ConfiguracionSemestre {
  fechaInicio: string; // YYYY-MM-DD
  fechaFin: string; // YYYY-MM-DD
}
