export interface ReporteReserva {
    id: string;
    codigo: string;
    fechaSolicitud: string;
    fechaSolicitudFormateada: string;
    horaInicio: string;
    fechaInicioFormateada: string;
    horaFin: string;
    fechaFinFormateada: string;
    cantidadPersonas: number;
    motivo: string;
    usuario: {
        id: string;
        nombre: string;
        apellido: string;
        correo: string;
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

export interface ReporteIncidente {
    id: string;
    descripcion: string;
    fechaReporte: string;
    fechaReporteFormateada: string;
    severidad: string;
    responsabilidad: string;
    costoEstimado: number;
    reserva: {
        codigo: string;
        espacio: {
            nombre: string;
        };
    };
    reportadoPor: {
        nombre: string;
        apellido: string;
    };
    estadoIncidente: {
        nombre: string;
    };
}

export interface ReporteOcupacion {
    id: string;
    nombre: string;
    ubicacion: string;
    totalReservas: number;
}

export interface ReporteReservasResponse {
    reporteReservas: ReporteReserva[];
}

export interface ReporteIncidentesResponse {
    reporteIncidentes: ReporteIncidente[];
}

export interface ReporteOcupacionResponse {
    reporteOcupacionEspacios: ReporteOcupacion[];
}

export interface ReporteBloqueo {
    id: string;
    espacio: {
        nombre: string;
    };
    fechaInicio: string;
    fechaInicioFormateada: string;
    fechaFin: string;
    fechaFinFormateada: string;
    motivo: string;
    tipoBloqueo: string;
    activo: boolean;
    creadoPor: {
        nombre: string;
    };
}

export interface ReporteBloqueosResponse {
    reporteBloqueos: ReporteBloqueo[];
}
