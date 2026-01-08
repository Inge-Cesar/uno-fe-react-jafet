import { client } from '../../config/apollo';
import { LOGIN_MUTATION } from '../../graphql/mutations/login.mutation';
import type { LoginResponse, LoginVariables } from '../../models/auth.types';

/**
 * Función para ejecutar la mutación de login.
 * @param variables - Las credenciales del usuario (correo y contraseña).
 * @returns Una promesa que se resuelve con los datos de la mutación.
 */
const login = async (variables: LoginVariables): Promise<LoginResponse> => {
  const { data } = await client.mutate<LoginResponse, LoginVariables>({
    mutation: LOGIN_MUTATION,
    variables,
  });

  if (!data) {
    throw new Error('No se recibieron datos de la mutación de login.');
  }

  // Si el login es exitoso, guardamos el token en localStorage.
  if (data.login.success && data.login.token) {
    localStorage.setItem('authToken', data.login.token);
  }

  return data;
};

/**
 * Función para cerrar la sesión del usuario.
 * Elimina el token de autenticación y limpia el caché de Apollo.
 */
const logout = () => {
  // Eliminar el token de localStorage.
  localStorage.removeItem('authToken');

  // Limpiar el caché de Apollo Client para asegurar que no queden datos de la sesión anterior.
  // Es importante hacer esto para que las queries protegidas no usen datos cacheados.
  client.clearStore();
};

export const authService = {
  login,
  logout,
};