import type { EstadoIncidente } from './estado_incidente.types';
import type { Usuario } from './usuario.type'; // Checked: usuario.type.ts
import type { Reserva } from './reserva.types'; // Checked: reserva.types.ts

// Using string unions instead of enums to avoid "erasableSyntaxOnly" issues if flag is on
export type Severidad = 'BAJA' | 'MEDIA' | 'ALTA' | 'CRITICA';
export type Responsabilidad = 'USUARIO' | 'INSTITUCION' | 'TERCERO' | 'OTRO';

export interface Incidente {
  id: number;
  reserva: Reserva; 
  descripcion: string;
  fechaReporte: string; 
  reportadoPor: Usuario | null;
  responsabilidad: Responsabilidad;
  estadoIncidente: EstadoIncidente;
  severidad: Severidad;
  costoEstimado?: number;
  fechaCierre?: string;
  resueltoPor?: Usuario | null;
  accionesTomadas?: string;
  observaciones?: string;
}

export interface GetAllIncidentesResponse {
  allIncidentes: Incidente[];
}

export interface GetIncidenteByIdResponse {
  incidenteById: Incidente;
}
