import type { Usuario } from './usuario.type';

/**
 * Tipos de datos para la autenticación.
 * Estos tipos se basan en el schema de GraphQL del backend.
 */

// Define la estructura de las variables que la mutación `login` espera como entrada.
export interface LoginVariables {
  correo: string;
  contrasena: string;
}

// Define la estructura del objeto que devuelve la mutación `login`.
export interface LoginResult {
  success: boolean;
  token: string | null;
  message: string | null;
  user: Usuario | null;
}

// Define la estructura completa de la respuesta de la mutación `login`.
// GraphQL envuelve el resultado bajo el nombre de la mutación.
export interface LoginResponse {
  login: LoginResult;
}