export interface Auditoria {
    id: string;
    usuario: {
        id: string;
        username: string; // Or nombre/apellido depending on UserType
        nombre: string;
        apellido: string;
    } | null;
    accion: string;
    tablaAfectada: string;
    registroId: number;
    fecha: string;
    datos: any; // GenericScalar can be anything, usually JSON
}

export interface GetAllAuditoriasResponse {
    allAuditorias: Auditoria[];
}

export interface GetAllAuditoriasVars {
    usuarioId?: string;
    accion?: string;
    tablaAfectada?: string;
    registroId?: number;
    fechaInicio?: string;
    fechaFin?: string;
    search?: string;
    limit?: number;
    offset?: number;
}
