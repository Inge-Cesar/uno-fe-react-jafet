
import React, { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { Tabla, type Column } from '../../shared/components/Tabla';
import { GET_ALL_AUDITORIAS } from '../../graphql/queries/auditoria.query';
import type { GetAllAuditoriasResponse, GetAllAuditoriasVars, Auditoria } from '../../models/auditoria.types';
import { Sidebar } from '../../shared/components/Sidebar';
import { TopBar } from '../../shared/components/Topbar';
import { FaEye, FaSearch, FaFilter } from 'react-icons/fa';
import './auditoria.css';

export const AuditoriaPage: React.FC = () => {
    // Estado para filtros
    const [filters, setFilters] = useState<GetAllAuditoriasVars>({
        search: '',
        fechaInicio: '',
        fechaFin: '',
        accion: '',
        tablaAfectada: ''
    });

    // Estado para modal de detalles
    const [selectedAudit, setSelectedAudit] = useState<Auditoria | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Query
    const { data, loading, error, refetch } = useQuery<GetAllAuditoriasResponse, GetAllAuditoriasVars>(
        GET_ALL_AUDITORIAS,
        {
            variables: { ...filters, limit: 100 },
            notifyOnNetworkStatusChange: true
        }
    );

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        refetch({ ...filters });
    };

    const handleViewDetails = (audit: Auditoria) => {
        setSelectedAudit(audit);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedAudit(null);
    };

    const columns: Column<Auditoria>[] = [
        { header: 'ID', accessor: 'id' },
        { header: 'Fecha', cell: (row) => new Date(row.fecha).toLocaleString() },
        { header: 'Usuario', cell: (row) => row.usuario ? `${row.usuario.nombre} ${row.usuario.apellido}` : 'Sistema' },
        { header: 'Acción', accessor: 'accion' },
        { header: 'Tabla', accessor: 'tablaAfectada' },
        { header: 'Registro ID', accessor: 'registroId' },
        {
            header: 'Detalles',
            cell: (row) => (
                <button className="btn-icon" onClick={() => handleViewDetails(row)} title="Ver Detalles">
                    <FaEye />
                </button>
            )
        }
    ];

    return (
        <div className="dashboard-layout">
            <Sidebar />
            <main className="dashboard-main-content">
                <TopBar />
                <div className="dashboard-page-content">
                    <div className="auditoria-view">
                        <div className="header-section">
                            <h1>Auditoría del Sistema</h1>
                            <p>Registro histórico de acciones y cambios.</p>
                        </div>

                        <div className="filters-section card">
                            <form onSubmit={handleSearch} className="filters-grid">
                                <div className="filter-group">
                                    <label>Búsqueda General</label>
                                    <div className="input-icon-wrapper">
                                        <FaSearch className="input-icon" />
                                        <input
                                            type="text"
                                            name="search"
                                            value={filters.search}
                                            onChange={handleFilterChange}
                                            placeholder="Usuario, Acción..."
                                        />
                                    </div>
                                </div>
                                <div className="filter-group">
                                    <label>Desde</label>
                                    <input
                                        type="date"
                                        name="fechaInicio"
                                        value={filters.fechaInicio}
                                        onChange={handleFilterChange}
                                    />
                                </div>
                                <div className="filter-group">
                                    <label>Hasta</label>
                                    <input
                                        type="date"
                                        name="fechaFin"
                                        value={filters.fechaFin}
                                        onChange={handleFilterChange}
                                    />
                                </div>
                                <div className="filter-group">
                                    <label>Acción</label>
                                    <input
                                        type="text"
                                        name="accion"
                                        value={filters.accion}
                                        onChange={handleFilterChange}
                                        placeholder="Ej: CREATE, UPDATE..."
                                    />
                                </div>
                                <div className="filter-group button-container">
                                    <button type="submit" className="btn btn-primary btn-filter">
                                        <FaFilter /> Filtrar
                                    </button>
                                </div>
                            </form>
                        </div>

                        <div className="table-section card">
                            {loading ? (
                                <p>Cargando auditoría...</p>
                            ) : error ? (
                                <p className="error-text">Error: {error.message}</p>
                            ) : (
                                <Tabla columns={columns} data={data?.allAuditorias || []} />
                            )}
                        </div>

                        {isModalOpen && selectedAudit && (
                            <div className="modal-overlay">
                                <div className="modal-content">
                                    <div className="modal-header">
                                        <h2>Detalle de Auditoría #{selectedAudit.id}</h2>
                                        <button onClick={handleCloseModal} className="modal-close-button">&times;</button>
                                    </div>
                                    <div className="modal-body">
                                        <div className="audit-details-grid">
                                            <div className="detail-item">
                                                <strong>Fecha:</strong> {new Date(selectedAudit.fecha).toLocaleString()}
                                            </div>
                                            <div className="detail-item">
                                                <strong>Usuario:</strong> {selectedAudit.usuario ? `${selectedAudit.usuario.nombre} ${selectedAudit.usuario.apellido} (${selectedAudit.usuario.username})` : 'Sistema'}
                                            </div>
                                            <div className="detail-item">
                                                <strong>Acción:</strong> {selectedAudit.accion}
                                            </div>
                                            <div className="detail-item">
                                                <strong>Tabla Afectada:</strong> {selectedAudit.tablaAfectada}
                                            </div>
                                            <div className="detail-item full-width">
                                                <strong>Datos Adicionales (JSON):</strong>
                                                <pre className="json-view">
                                                    {selectedAudit.datos ? JSON.stringify(selectedAudit.datos, null, 2) : 'Sin datos adicionales'}
                                                </pre>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="modal-footer">
                                        <button onClick={handleCloseModal} className="btn btn-secondary">Cerrar</button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};
