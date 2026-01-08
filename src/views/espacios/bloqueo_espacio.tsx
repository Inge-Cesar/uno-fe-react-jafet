import React from 'react';
import { useAuth } from '../../app/providers/AuthProvider';
import { isAdmin, isEncargado } from '../../shared/constants/roles';
import { BloqueoEspacioAdmin } from './components/BloqueoEspacioAdmin';
import { BloqueoEspacioEncargado } from './components/BloqueoEspacioEncargado';
import { Sidebar } from '../../shared/components/Sidebar';
import { TopBar } from '../../shared/components/Topbar';
import './bloqueo_espacio.css';

export const BloqueosEspacioPage: React.FC = () => {
  const { user } = useAuth();

  const renderContent = () => {
    if (!user) return <p>Cargando usuario...</p>;

    if (isAdmin(user.rol.id)) {
      return <BloqueoEspacioAdmin />;
    }

    if (isEncargado(user.rol.id)) {
      return <BloqueoEspacioEncargado />;
    }

    return (
      <div className="access-denied">
        <h2>Acceso Restringido</h2>
        <p>No tienes permiso para ver esta sección.</p>
      </div>
    );
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main-content">
        <TopBar />
        <div className="dashboard-page-content">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};