/**
 * Constantes para los IDs de roles en el sistema
 * Estos IDs deben coincidir con los IDs en la base de datos
 * Backend: 1=Admin, 2=Encargado, 3=Docente
 */
export const ROLE_IDS = {
  ADMIN: '1',
  ENCARGADO: '2',
  DOCENTE: '3',
} as const;

/**
 * Helper para verificar si un rol requiere carrera
 * @param rolId - ID del rol a verificar (puede ser string o number)
 * @returns true si el rol requiere carrera (Encargado o Docente)
 */
export const requiresCarrera = (rolId: string | number): boolean => {
  const id = String(rolId); // Convertir a string para comparación consistente
  return id === ROLE_IDS.ENCARGADO || id === ROLE_IDS.DOCENTE;
};

/**
 * Helper para verificar si un usuario es administrador
 * @param rolId - ID del rol a verificar (puede ser string o number)
 * @returns true si el rol es Admin
 */
export const isAdmin = (rolId: string | number): boolean => {
  return String(rolId) === ROLE_IDS.ADMIN;
};

/**
 * Helper para verificar si un usuario es encargado
 * @param rolId - ID del rol a verificar (puede ser string o number)
 * @returns true si el rol es Encargado
 */
export const isEncargado = (rolId: string | number): boolean => {
  return String(rolId) === ROLE_IDS.ENCARGADO;
};

/**
 * Helper para verificar si un usuario es docente
 * @param rolId - ID del rol a verificar (puede ser string o number)
 * @returns true si el rol es Docente
 */
export const isDocente = (rolId: string | number): boolean => {
  return String(rolId) === ROLE_IDS.DOCENTE;
};
