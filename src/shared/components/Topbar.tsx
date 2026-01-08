import React, { useContext } from 'react';
import { FaMoon, FaSun } from 'react-icons/fa';
import { ThemeContext } from '../../app/providers/ThemeProvider';
import { useAuth } from '../../app/providers/AuthProvider';
import './Topbar.css';

export const TopBar: React.FC = () => {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const { user, isLoading } = useAuth(); // Obtenemos el usuario y el estado de carga desde el contexto de autenticación.

  return (
    <header className="top-bar">
      <div className="top-bar-content">
        {/* El título podría ser dinámico según la ruta actual */}

        <h1 className="top-bar-title">Universidad Nacional del Oriente</h1>

        <div className="top-bar-actions">
          <button onClick={toggleTheme} className="theme-toggle-button">
            {theme === 'light' ? <FaMoon /> : <FaSun />}
          </button>

          <div className="user-profile">
            <span className="user-profile-name">
              {isLoading ? 'Cargando...' : user ? `${user.nombre} ${user.apellido}` : 'Invitado'}
            </span>
            <img
              src={user?.imagen ?? 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
              alt="Avatar de usuario"
              className="user-profile-avatar"
            />
          </div>
        </div>
      </div>
    </header>
  );
};