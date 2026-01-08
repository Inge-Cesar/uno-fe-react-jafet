import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/providers/AuthProvider';
import type { LoginVariables } from '../../models/auth.types';
import './login.css';
// Asume que tienes un logo en la carpeta de assets. ¡Asegúrate de reemplazarlo!
import universityLogo from '../../assets/logo.png';

export const LoginPage: React.FC = () => {
  const [credentials, setCredentials] = useState<LoginVariables>({
    correo: '',
    contrasena: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCredentials(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await login(credentials);
      // Login exitoso y estado global actualizado. Navegamos al dashboard.
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error al intentar iniciar sesión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <img src={universityLogo} alt="Logo de la Universidad" className="login-logo" />
          <h1>Acceso al Sistema</h1>
          <p>Por favor, ingrese sus credenciales</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="correo">Correo Electrónico</label>
            <input
              id="correo"
              type="email"
              name="correo"
              placeholder="ej: usuario@uno.edu.bo"
              value={credentials.correo}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="contrasena">Contraseña</label>
            <input
              id="contrasena"
              type="password"
              name="contrasena"
              placeholder="••••••••"
              value={credentials.contrasena}
              onChange={handleChange}
              required
            />
          </div>
          {error && <div className="error-message">{error}</div>}
          <button type="submit" disabled={loading} className="login-button">
            {loading ? <span className="spinner"></span> : 'Ingresar'}
          </button>
        </form>
      </div>
    </div>
  );
};