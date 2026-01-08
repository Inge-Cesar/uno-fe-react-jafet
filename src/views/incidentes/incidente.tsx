import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { Tabla, type Column } from '../../shared/components/Tabla';
import { GET_ALL_INCIDENTES } from '../../graphql/queries/incidente.query';
import { GET_ALL_ESTADOS_INCIDENTE } from '../../graphql/queries/estado_incidente.query';
import { GET_ALL_RESERVAS } from '../../graphql/queries/reserva.query';
import {
    CREATE_INCIDENTE_MUTATION,
    UPDATE_INCIDENTE_MUTATION,
    DELETE_INCIDENTE_MUTATION
} from '../../graphql/mutations/incidente.mutation';
import type { Incidente, GetAllIncidentesResponse } from '../../models/incidente.type';
import type { GetAllEstadosIncidenteResponse } from '../../models/estado_incidente.types';
import type { GetAllReservasResponse, Reserva } from '../../models/reserva.types';
import './incidente.css';
import { Sidebar } from '../../shared/components/Sidebar';
import { TopBar } from '../../shared/components/Topbar';
import { RequirePermission } from '../../shared/components/RequirePermission';
import { FaEdit, FaTrash, FaSearch } from 'react-icons/fa';
import Swal from 'sweetalert2';

const SEVERIDAD_OPTIONS = ['BAJA', 'MEDIA', 'ALTA', 'CRITICA'];
const RESPONSABILIDAD_OPTIONS = ['USUARIO', 'INSTITUCION', 'TERCERO', 'OTRO'];

interface FormState {
    reservaId: string;
    descripcion: string;
    responsabilidad: string;
    estadoIncidenteId: string;
    severidad: string;
    costoEstimado: string;
    accionesTomadas: string;
    observaciones: string;
}

const INITIAL_FORM_STATE: FormState = {
    reservaId: '',
    descripcion: '',
    responsabilidad: 'USUARIO',
    estadoIncidenteId: '',
    severidad: 'BAJA',
    costoEstimado: '',
    accionesTomadas: '',
    observaciones: ''
};

export const IncidentePage: React.FC = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [incidenteToEdit, setIncidenteToEdit] = useState<Incidente | null>(null);
    const [formState, setFormState] = useState<FormState>(INITIAL_FORM_STATE);

    // Estado para búsqueda de reserva
    const [codigoReservaSearch, setCodigoReservaSearch] = useState('');
    const [reservaEncontrada, setReservaEncontrada] = useState<Reserva | null>(null);
    const [searchError, setSearchError] = useState<string | null>(null);

    // IDs de Estados Clave
    const [idEstadoAbierto, setIdEstadoAbierto] = useState<string>('');
    const [idsEstadosResolucion, setIdsEstadosResolucion] = useState<string[]>([]); // Resuelto, Cerrado

    // Queries
    const { data, loading, error } = useQuery<GetAllIncidentesResponse>(GET_ALL_INCIDENTES);
    const { data: dataEstados } = useQuery<GetAllEstadosIncidenteResponse>(GET_ALL_ESTADOS_INCIDENTE);

    useEffect(() => {
        if (dataEstados?.allEstadosIncidente) {
            const abierto = dataEstados.allEstadosIncidente.find(e => e.nombre.toLowerCase() === 'abierto');
            if (abierto) setIdEstadoAbierto(String(abierto.id));

            const resolucion = dataEstados.allEstadosIncidente
                .filter(e => ['resuelto', 'cerrado', 'finalizado'].includes(e.nombre.toLowerCase()))
                .map(e => String(e.id));
            setIdsEstadosResolucion(resolucion);
        }
    }, [dataEstados]);


    // Query para búsqueda de reservas
    const { refetch: fetchReservas, loading: searchingReserva } = useQuery<GetAllReservasResponse>(GET_ALL_RESERVAS, { skip: true });

    // Mutations
    const [createIncidente, { loading: creating }] = useMutation(CREATE_INCIDENTE_MUTATION, {
        refetchQueries: [{ query: GET_ALL_INCIDENTES }],
    });
    const [updateIncidente, { loading: updating }] = useMutation(UPDATE_INCIDENTE_MUTATION, {
        refetchQueries: [{ query: GET_ALL_INCIDENTES }],
    });
    const [deleteIncidente] = useMutation(DELETE_INCIDENTE_MUTATION, {
        refetchQueries: [{ query: GET_ALL_INCIDENTES }],
    });

    useEffect(() => {
        if (incidenteToEdit) {
            setFormState({
                reservaId: String(incidenteToEdit.reserva.id),
                descripcion: incidenteToEdit.descripcion,
                responsabilidad: incidenteToEdit.responsabilidad,
                estadoIncidenteId: String(incidenteToEdit.estadoIncidente.id),
                severidad: incidenteToEdit.severidad,
                costoEstimado: incidenteToEdit.costoEstimado ? String(incidenteToEdit.costoEstimado) : '',
                accionesTomadas: incidenteToEdit.accionesTomadas || '',
                observaciones: incidenteToEdit.observaciones || ''
            });
            // Casting necesario para evitar problemas de tipos estrictos si faltan campos profundos
            setReservaEncontrada(incidenteToEdit.reserva as unknown as Reserva);
            setCodigoReservaSearch(incidenteToEdit.reserva.codigo ?? '');
            setCodigoReservaSearch(incidenteToEdit.reserva.codigo ?? '');
        } else {
            // Al crear, forzamos estado Abierto
            setFormState({
                ...INITIAL_FORM_STATE,
                estadoIncidenteId: idEstadoAbierto // Auto-set Abierto if found
            });
            setReservaEncontrada(null);
            setCodigoReservaSearch('');
            setSearchError(null);
        }
    }, [incidenteToEdit, idEstadoAbierto]); // Add idEstadoAbierto dependency

    const handleOpenModal = (incidente?: Incidente) => {
        setIncidenteToEdit(incidente ?? null);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setIncidenteToEdit(null);
        setFormState(INITIAL_FORM_STATE);
        setReservaEncontrada(null);
        setCodigoReservaSearch('');
        setSearchError(null);
    };

    const handleSearchReserva = async () => {
        if (!codigoReservaSearch.trim()) {
            setSearchError('Ingrese un código');
            return;
        }
        setSearchError(null);

        try {
            const result = await fetchReservas();
            const reservas = result.data?.allReservas || [];

            const found = reservas.find(r => r.codigo.toLowerCase() === codigoReservaSearch.trim().toLowerCase());

            if (found) {
                setReservaEncontrada(found);
                setFormState(prev => ({ ...prev, reservaId: found.id }));
                setSearchError(null);
            } else {
                setReservaEncontrada(null);
                setFormState(prev => ({ ...prev, reservaId: '' }));
                setSearchError('Reserva no encontrada con ese código');
            }
        } catch (error) {
            console.error(error);
            setSearchError('Error al buscar reserva');
        }
    };

    const columns: Column<Incidente>[] = [
        { header: 'ID', accessor: 'id' },
        { header: 'Reserva', cell: (row) => `Reserva #${row.reserva.id}` },
        {
            header: 'Estado',
            cell: (row) => (
                <span style={{
                    color: row.estadoIncidente?.colorHex || '#000',
                    fontWeight: 'bold',
                    border: `1px solid ${row.estadoIncidente?.colorHex || '#000'} `,
                    padding: '2px 8px',
                    borderRadius: '12px'
                }}>
                    {row.estadoIncidente?.nombre}
                </span>
            )
        },
        {
            header: 'Severidad',
            cell: (row) => <span className={`badge badge-severidad-${row.severidad}`}>{row.severidad}</span>
        },
        { header: 'Fecha Reporte', cell: (row) => new Date(row.fechaReporte).toLocaleDateString() },
        {
            header: 'Acciones',
            cell: (row) => (
                <div className="action-buttons">
                    <RequirePermission permission="editar_incidente">
                        <button className="btn-icon btn-edit" onClick={() => handleOpenModal(row)} title="Editar">
                            <FaEdit />
                        </button>
                    </RequirePermission>
                    <RequirePermission permission="eliminar_incidente">
                        <button className="btn-icon btn-delete" onClick={() => handleDelete(row.id)} title="Eliminar">
                            <FaTrash />
                        </button>
                    </RequirePermission>
                </div>
            ),
        },
    ];

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormState(prevState => ({ ...prevState, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const isEditing = incidenteToEdit !== null;

        if (!formState.reservaId) {
            Swal.fire('Error', 'Debe buscar y seleccionar una reserva válida.', 'error');
            return;
        }

        try {
            const variables: any = {
                ...formState,
                costoEstimado: formState.costoEstimado ? parseFloat(formState.costoEstimado) : null
            };

            if (isEditing) {
                await updateIncidente({ variables: { id: incidenteToEdit!.id, ...variables } });
            } else {
                // Para crear, usamos el código de la reserva encontrada
                await createIncidente({
                    variables: {
                        ...variables,
                        reservaCodigo: reservaEncontrada?.codigo
                    }
                });
            }
            handleCloseModal();
            Swal.fire('¡Éxito!', `Incidente ${isEditing ? 'actualizado' : 'creado'} correctamente.`, 'success');
        } catch (err: any) {
            Swal.fire('Error', err.message || 'Error al guardar el incidente', 'error');
        }
    };

    const handleDelete = async (id: number) => {
        const result = await Swal.fire({
            title: '¿Estás seguro?',
            text: "No podrás revertir esta acción.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Sí, ¡eliminar!',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                await deleteIncidente({ variables: { id } });
                Swal.fire('¡Eliminado!', 'El incidente ha sido eliminado.', 'success');
            } catch (err) {
                Swal.fire('Error', 'No se pudo eliminar el incidente.', 'error');
            }
        }
    };

    return (
        <div className="dashboard-layout">
            <Sidebar />
            <main className="dashboard-main-content">
                <TopBar />
                <div className="dashboard-page-content">
                    <div className="incidente-view">
                        <div className="incidente-header">
                            <div>
                                <h1 className="incidente-title">Gestión de Incidentes</h1>
                                <p className="incidente-subtitle">Reporte y seguimiento de incidentes en reservas.</p>
                            </div>
                            <div className="incidente-actions">
                                <RequirePermission permission="crear_incidente">
                                    <button onClick={() => handleOpenModal()} className="btn btn-primary">
                                        Reportar Incidente
                                    </button>
                                </RequirePermission>
                            </div>
                        </div>

                        {loading && <p>Cargando...</p>}
                        {error && <p>Error: {error.message}</p>}
                        {!loading && !error && (
                            <Tabla columns={columns} data={data?.allIncidentes ?? []} />
                        )}

                        {isModalOpen && (
                            <div className="modal-overlay">
                                <div className="modal-content large-modal">
                                    <div className="modal-header">
                                        <h2>{incidenteToEdit ? 'Editar Incidente' : 'Reportar Incidente'}</h2>
                                        <button onClick={handleCloseModal} className="modal-close-button">&times;</button>
                                    </div>
                                    <form onSubmit={handleSubmit}>
                                        <div className="modal-body">
                                            <div className="form-grid">
                                                <div className="form-group full-width">
                                                    <label>Buscar Reserva (Código) *</label>
                                                    <div className="search-input-group">
                                                        <input
                                                            type="text"
                                                            value={codigoReservaSearch}
                                                            onChange={(e) => setCodigoReservaSearch(e.target.value)}
                                                            placeholder="Ej: RES-123"
                                                            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleSearchReserva())}
                                                            readOnly={!!incidenteToEdit}
                                                        />
                                                        {!incidenteToEdit && (
                                                            <button type="button" className="btn-search" onClick={handleSearchReserva} disabled={searchingReserva}>
                                                                <FaSearch />
                                                            </button>
                                                        )}
                                                    </div>
                                                    {searchError && <p className="error-text">{searchError}</p>}

                                                    {reservaEncontrada && (
                                                        <div className="reserva-info-card">
                                                            <h4>Información de la Reserva</h4>
                                                            <div className="reserva-info-grid">
                                                                <div className="info-item">
                                                                    <span className="info-label">Usuario:</span>
                                                                    <span className="info-value">{reservaEncontrada.usuario?.nombre} {reservaEncontrada.usuario?.apellido}</span>
                                                                </div>
                                                                <div className="info-item">
                                                                    <span className="info-label">Espacio:</span>
                                                                    <span className="info-value">{reservaEncontrada.espacio?.nombre}</span>
                                                                </div>
                                                                <div className="info-item">
                                                                    <span className="info-label">Fecha:</span>
                                                                    <span className="info-value">{new Date(reservaEncontrada.fechaSolicitud).toLocaleDateString()}</span>
                                                                </div>
                                                                <div className="info-item">
                                                                    <span className="info-label">Horario:</span>
                                                                    <span className="info-value">
                                                                        {new Date(reservaEncontrada.horaInicio).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -
                                                                        {new Date(reservaEncontrada.horaFin).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                                    </span>
                                                                </div>
                                                                <div className="info-item">
                                                                    <span className="info-label">Estado:</span>
                                                                    <span className="info-value" style={{ color: reservaEncontrada.estadoReserva?.colorHex }}>
                                                                        {reservaEncontrada.estadoReserva?.nombre}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="form-group">
                                                    <label>Severidad *</label>
                                                    <select name="severidad" value={formState.severidad} onChange={handleInputChange}>
                                                        {SEVERIDAD_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                                    </select>
                                                </div>
                                                <div className="form-group">
                                                    <label>Responsabilidad *</label>
                                                    <select name="responsabilidad" value={formState.responsabilidad} onChange={handleInputChange}>
                                                        {RESPONSABILIDAD_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                                    </select>
                                                </div>
                                                <div className="form-group">
                                                    <label>Estado *</label>
                                                    <select
                                                        name="estadoIncidenteId"
                                                        value={formState.estadoIncidenteId}
                                                        onChange={handleInputChange}
                                                        required
                                                        disabled={!incidenteToEdit && !!idEstadoAbierto} // Disable if creating and we have logic
                                                    >
                                                        <option value="">Seleccione Estado</option>
                                                        {dataEstados?.allEstadosIncidente.map(estado => (
                                                            <option key={estado.id} value={estado.id}>{estado.nombre}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div className="form-group full-width">
                                                    <label>Descripción *</label>
                                                    <textarea name="descripcion" value={formState.descripcion} onChange={handleInputChange} required></textarea>
                                                </div>

                                                {idsEstadosResolucion.includes(formState.estadoIncidenteId) && (
                                                    <div className="resolution-fields" style={{ gridColumn: '1 / -1', display: 'grid', gridTemplateColumns: 'inherit', gap: 'inherit', padding: '1rem 0', borderTop: '1px dashed #cbd5e1', marginTop: '1rem' }}>
                                                        <h4 style={{ gridColumn: '1 / -1', margin: '0 0 0.5rem 0', color: '#475569' }}>Datos de Resolución</h4>
                                                        <div className="form-group">
                                                            <label>Costo Estimado</label>
                                                            <input type="number" step="0.01" name="costoEstimado" value={formState.costoEstimado} onChange={handleInputChange} />
                                                        </div>
                                                        <div className="form-group full-width">
                                                            <label>Acciones Tomadas *</label>
                                                            <textarea name="accionesTomadas" value={formState.accionesTomadas} onChange={handleInputChange} required></textarea>
                                                        </div>
                                                        <div className="form-group full-width">
                                                            <label>Observaciones (Admin)</label>
                                                            <textarea name="observaciones" value={formState.observaciones} onChange={handleInputChange}></textarea>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <div className="modal-footer">
                                            <button type="button" onClick={handleCloseModal} className="btn btn-secondary">Cancelar</button>
                                            <button type="submit" className="btn btn-primary" disabled={creating || updating}>
                                                {creating || updating ? 'Guardando...' : 'Guardar'}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};
