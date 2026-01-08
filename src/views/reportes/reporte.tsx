import React, { useState } from 'react';
import ReporteReservas from './components/ReporteReservas';
import ReporteIncidentes from './components/ReporteIncidentes';
import ReporteOcupacion from './components/ReporteOcupacion';
import ReporteBloqueos from './components/ReporteBloqueos';
import { Sidebar } from '../../shared/components/Sidebar';
import { TopBar } from '../../shared/components/Topbar';
import { useAuth } from '../../app/providers/AuthProvider';
import './reporte.css';

const ReporteView: React.FC = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'reservas' | 'incidentes' | 'ocupacion' | 'bloqueos'>('reservas');

    // Debugging Role
    console.log("RBAC Debug: User Role:", user?.rol?.nombre);

    // Si el usuario es Docente, solo puede ver reservas e incidentes.
    // Usamos toLowerCase() y trim() para evitar errores de coincidencia exacta.
    const isDocente = user?.rol?.nombre?.trim().toLowerCase() === 'docente';

    return (
        <div className="dashboard-layout">
            <Sidebar />
            <div className="dashboard-main-content">
                <TopBar />

                <div className="reporte-container">
                    <div className="reporte-header">
                        <h1>Reportes del Sistema</h1>
                        <p>Genere y exporte reportes detallados de la gestión de espacios.</p>
                    </div>

                    <div className="report-tabs">
                        <button
                            className={activeTab === 'reservas' ? 'active' : ''}
                            onClick={() => setActiveTab('reservas')}
                        >
                            Reservas
                        </button>
                        <button
                            className={activeTab === 'incidentes' ? 'active' : ''}
                            onClick={() => setActiveTab('incidentes')}
                        >
                            Incidentes
                        </button>
                        {!isDocente && (
                            <>
                                <button
                                    className={activeTab === 'ocupacion' ? 'active' : ''}
                                    onClick={() => setActiveTab('ocupacion')}
                                >
                                    Ocupación
                                </button>
                                <button
                                    className={activeTab === 'bloqueos' ? 'active' : ''}
                                    onClick={() => setActiveTab('bloqueos')}
                                >
                                    Bloqueos
                                </button>
                            </>
                        )}
                    </div>

                    <div className="report-content">
                        {activeTab === 'reservas' && <ReporteReservas />}
                        {activeTab === 'incidentes' && <ReporteIncidentes />}
                        {!isDocente && activeTab === 'ocupacion' && <ReporteOcupacion />}
                        {!isDocente && activeTab === 'bloqueos' && <ReporteBloqueos />}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReporteView;
