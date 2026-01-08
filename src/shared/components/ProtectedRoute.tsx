import React from 'react';
import { Navigate } from 'react-router-dom';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

/**
 * Un componente de orden superior que protege una ruta.
 * Verifica si el usuario está autenticado buscando un token en localStorage.
 * Si el usuario no está autenticado, lo redirige a la página de login.
 *
 * @param {React.ReactNode} children - El componente o la página a renderizar si el usuario está autenticado.
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  // La misma clave que usamos en auth.service.ts para guardar el token.
  const token = localStorage.getItem('authToken');

  if (!token) {
    // Si no hay token, redirige al usuario a la página de login.
    // 'replace' evita que el usuario pueda volver a la ruta protegida con el botón "atrás" del navegador.
    return <Navigate to="/login" replace />;
  }

  // Si hay un token, renderiza el contenido protegido.
  return <>{children}</>;
};