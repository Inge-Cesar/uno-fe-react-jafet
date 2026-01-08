import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { Tabla, type Column } from '../../../shared/components/Tabla';
// Usamos la misma query general, pero el backend la filtrará por nosotros o lo haremos en frontend
import { GET_ALL_BLOQUEOS_ESPACIO } from '../../../graphql/queries/bloqueo_espacio.query';
import { GET_ESPACIOS_BY_ENCARGADO } from '../../../graphql/queries/encargado_espacio.query';
import { CREATE_BLOQUEO_ESPACIO_MUTATION, UPDATE_BLOQUEO_ESPACIO_MUTATION, DELETE_BLOQUEO_ESPACIO_MUTATION } from '../../../graphql/mutations/bloqueo_espacio.mutations';
import type { BloqueoEspacio, GetAllBloqueosEspacioResponse, TipoBloqueo } from '../../../models/bloqueo_espacio.types';
import type { GetEspaciosByEncargadoResponse } from '../../../models/encargado_espacio.types';
import '../bloqueo_espacio.css';
import { RequirePermission } from '../../../shared/components/RequirePermission';
import { FaEdit, FaTrash } from 'react-icons/fa';
import Swal from 'sweetalert2';
import { format } from 'date-fns';
import { useAuth } from '../../../app/providers/AuthProvider';

type FormState = Omit<BloqueoEspacio, 'id' | 'espacio' | 'creadoPor' | 'tipoBloqueo'> & {
    espacioId: string;
    tipoBloqueo: TipoBloqueo;
};

const TIPO_BLOQUEO_OPTIONS: { value: TipoBloqueo, label: string }[] = [
    { value: 'MANTENIMIENTO', label: 'Mantenimiento' },
    { value: 'EVENTO_ESPECIAL', label: 'Evento Especial' },
    { value: 'CIERRE_ADMINISTRATIVO', label: 'Cierre Administrativo' },
    { value: 'OTRO', label: 'Otro' },
];

const INITIAL_FORM_STATE: FormState = {
    fechaInicio: '',
    fechaFin: '',
    motivo: '',
    activo: true,
    espacioId: '',
    tipoBloqueo: 'OTRO',
};

export const BloqueoEspacioEncargado: React.FC = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [bloqueoToEdit, setBloqueoToEdit] = useState<BloqueoEspacio | null>(null);
    const [formState, setFormState] = useState<FormState>(INITIAL_FORM_STATE);

    const { user } = useAuth();

    // Queries
    const { data, loading, error } = useQuery<GetAllBloqueosEspacioResponse>(GET_ALL_BLOQUEOS_ESPACIO);

    // Query específica para encargados
    const { data: encryptedSpacesData, loading: spacesLoading, error: spacesError } = useQuery<GetEspaciosByEncargadoResponse>(GET_ESPACIOS_BY_ENCARGADO, {
        variables: { usuarioId: user?.id },
        skip: !user
    });

    console.log('🔍 DEBUG Encargado:', {
        userId: user?.id,
        userRole: user?.rol?.nombre,
        spacesLoading,
        spacesError,
        data: encryptedSpacesData,
        spacesCount: encryptedSpacesData?.espaciosByEncargado?.length
    });

    // Mutaciones
    const [createBloqueo, { loading: creating }] = useMutation(CREATE_BLOQUEO_ESPACIO_MUTATION, {
        refetchQueries: [{ query: GET_ALL_BLOQUEOS_ESPACIO }],
    });
    const [updateBloqueo, { loading: updating }] = useMutation(UPDATE_BLOQUEO_ESPACIO_MUTATION, {
        refetchQueries: [{ query: GET_ALL_BLOQUEOS_ESPACIO }],
    });
    const [deleteBloqueo] = useMutation(DELETE_BLOQUEO_ESPACIO_MUTATION, {
        refetchQueries: [{ query: GET_ALL_BLOQUEOS_ESPACIO }],
    });

    const formatDateForInput = (isoDate: string) => {
        if (!isoDate) return '';
        return format(new Date(isoDate), "yyyy-MM-dd'T'HH:mm");
    };

    useEffect(() => {
        if (bloqueoToEdit) {
            setFormState({
                espacioId: bloqueoToEdit.espacio.id,
                fechaInicio: formatDateForInput(bloqueoToEdit.fechaInicio),
                fechaFin: formatDateForInput(bloqueoToEdit.fechaFin),
                motivo: bloqueoToEdit.motivo,
                tipoBloqueo: bloqueoToEdit.tipoBloqueo,
                activo: bloqueoToEdit.activo,
            });
        } else {
            setFormState(INITIAL_FORM_STATE);
        }
    }, [bloqueoToEdit]);

    const handleOpenModal = (bloqueo?: BloqueoEspacio) => {
        setBloqueoToEdit(bloqueo ?? null);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setBloqueoToEdit(null);
        setFormState(INITIAL_FORM_STATE);
    };

    const columns: Column<BloqueoEspacio>[] = [
        { header: 'Nro', cell: (_, index) => index + 1 },
        { header: 'Espacio', cell: (b) => `${b.espacio.nombre} (${b.espacio.edificio.nombre})` },
        { header: 'Fecha Inicio', cell: (b) => format(new Date(b.fechaInicio), 'dd/MM/yyyy HH:mm') },
        { header: 'Fecha Fin', cell: (b) => format(new Date(b.fechaFin), 'dd/MM/yyyy HH:mm') },
        { header: 'Tipo', accessor: 'tipoBloqueo' },
        { header: 'Motivo', accessor: 'motivo' },
        {
            header: 'Estado', cell: (b) => (
                <span className={`status-badge ${b.activo ? 'status-badge-active' : 'status-badge-inactive'}`}>
                    {b.activo ? 'Activo' : 'Inactivo'}
                </span>
            )
        },
        {
            header: 'Acciones',
            cell: (bloqueo) => (
                <div className="action-buttons">
                    <RequirePermission permission="editar_bloqueo_espacio">
                        <button className="btn-icon btn-edit" onClick={() => handleOpenModal(bloqueo)} title="Editar Bloqueo">
                            <FaEdit />
                        </button>
                    </RequirePermission>
                    <RequirePermission permission="eliminar_bloqueo_espacio">
                        <button className="btn-icon btn-delete" onClick={() => handleDelete(bloqueo.id)} title="Eliminar Bloqueo">
                            <FaTrash />
                        </button>
                    </RequirePermission>
                </div>
            ),
        },
    ];

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const isCheckbox = type === 'checkbox';
        setFormState(prevState => ({ ...prevState, [name]: isCheckbox ? (e.target as HTMLInputElement).checked : value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const isEditing = bloqueoToEdit !== null;

        if (new Date(formState.fechaInicio) >= new Date(formState.fechaFin)) {
            handleCloseModal();
            Swal.fire('Fechas inválidas', 'La fecha de inicio debe ser anterior a la fecha de fin.', 'error');
            return;
        }

        try {
            const variables = {
                ...formState,
                fechaInicio: new Date(formState.fechaInicio).toISOString(),
                fechaFin: new Date(formState.fechaFin).toISOString(),
            };

            let result;
            if (isEditing) {
                result = await updateBloqueo({ variables: { id: bloqueoToEdit!.id, ...variables } });
            } else {
                result = await createBloqueo({ variables });
            }

            // Verificar la respuesta del backend
            const mutationName = isEditing ? 'updateBloqueoEspacio' : 'createBloqueoEspacio';
            const response = (result.data as any)?.[mutationName];

            if (response?.success) {
                handleCloseModal();
                Swal.fire({
                    title: '¡Éxito!',
                    text: response.message || `El bloqueo se ha ${isEditing ? 'actualizado' : 'creado'} correctamente.`,
                    icon: 'success',
                    timer: 2000,
                    showConfirmButton: false,
                });
            } else {
                handleCloseModal();
                Swal.fire('Error', response?.message || 'No se pudo guardar el bloqueo.', 'error');
            }
        } catch (err: any) {
            console.error('Error guardando el bloqueo:', err);
            handleCloseModal();
            Swal.fire('Error', err.message || 'Hubo un problema al guardar el bloqueo.', 'error');
        }
    };

    const handleDelete = async (id: string) => {
        const result = await Swal.fire({
            title: '¿Estás seguro?',
            text: "No podrás revertir esta acción.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sí, ¡eliminar!',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                const deleteResult = await deleteBloqueo({ variables: { id } });
                const response = (deleteResult.data as any)?.deleteBloqueoEspacio;

                if (response?.success) {
                    Swal.fire({
                        title: '¡Eliminado!',
                        text: response.message || 'El bloqueo ha sido eliminado.',
                        icon: 'success',
                        timer: 2000,
                        showConfirmButton: false,
                    });
                } else {
                    Swal.fire('Error', response?.message || 'No se pudo eliminar el bloqueo.', 'error');
                }
            } catch (err: any) {
                console.error('Error eliminando el bloqueo:', err);
                Swal.fire('Error', err.message || 'No se pudo eliminar el bloqueo.', 'error');
            }
        }
    };

    // Filtrado de bloqueos: mostrar solo los que corresponden a espacios del encargado.
    const assignedSpaceIds = encryptedSpacesData?.espaciosByEncargado?.map((e: any) => String(e.id)) || [];

    const filteredBloqueos = data?.allBloqueosEspacio?.filter(b =>
        assignedSpaceIds.includes(String(b.espacio.id))
    ) || [];

    return (
        <div className="bloqueos-view">
            <div className="bloqueos-header">
                <div>
                    <h1 className="bloqueos-title">Mis Bloqueos (Encargado)</h1>
                    <p className="bloqueos-subtitle">Gestiona los bloqueos de los espacios asignados a tu cargo.</p>
                </div>
                <div>
                    <RequirePermission permission="crear_bloqueo_espacio">
                        <button onClick={() => handleOpenModal()} className="btn btn-primary">
                            Añadir Nuevo Bloqueo
                        </button>
                    </RequirePermission>
                </div>
            </div>

            {loading && <p className="loading-message">Cargando bloqueos...</p>}
            {error && <p className="error-message">Error al cargar los datos: {error.message}</p>}
            {!loading && !error && (
                <Tabla
                    columns={columns}
                    data={filteredBloqueos.sort((a, b) => parseInt(a.id) - parseInt(b.id))}
                />
            )}

            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <form onSubmit={handleSubmit}>
                            <div className="modal-header">
                                <h2>{bloqueoToEdit ? 'Editar Bloqueo' : 'Añadir Nuevo Bloqueo'}</h2>
                                <button type="button" onClick={handleCloseModal} className="modal-close-button">&times;</button>
                            </div>
                            <div className="modal-body">
                                <div className="form-grid">
                                    <div className="form-group full-width">
                                        <label htmlFor="espacioId">Espacio *</label>
                                        <select id="espacioId" name="espacioId" value={formState.espacioId} onChange={handleInputChange} required>
                                            <option value="" disabled>Selecciona un espacio</option>
                                            {spacesLoading ? (
                                                <option disabled>Cargando espacios...</option>
                                            ) : encryptedSpacesData?.espaciosByEncargado && encryptedSpacesData.espaciosByEncargado.length > 0 ? (
                                                encryptedSpacesData.espaciosByEncargado.map((espacio) => (
                                                    <option key={espacio.id} value={espacio.id}>{espacio.nombre}</option>
                                                ))
                                            ) : (
                                                <option disabled>No tienes espacios asignados</option>
                                            )}
                                        </select>
                                        <small className="help-text">
                                            {spacesLoading ? 'Cargando sus asignaciones...' :
                                                spacesError ? 'Error al cargar asignaciones.' :
                                                    'Solo se muestran los espacios que tiene asignados.'}
                                        </small>
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="fechaInicio">Fecha y Hora de Inicio</label>
                                        <input type="datetime-local" id="fechaInicio" name="fechaInicio" value={formState.fechaInicio} onChange={handleInputChange} required />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="fechaFin">Fecha y Hora de Fin</label>
                                        <input type="datetime-local" id="fechaFin" name="fechaFin" value={formState.fechaFin} onChange={handleInputChange} required />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="tipoBloqueo">Tipo de Bloqueo</label>
                                        <select id="tipoBloqueo" name="tipoBloqueo" value={formState.tipoBloqueo} onChange={handleInputChange} required>
                                            {TIPO_BLOQUEO_OPTIONS.map(option => (
                                                <option key={option.value} value={option.value}>{option.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-group full-width">
                                        <label htmlFor="motivo">Motivo</label>
                                        <textarea id="motivo" name="motivo" value={formState.motivo} onChange={handleInputChange} required></textarea>
                                    </div>
                                    <div className="form-group-toggle">
                                        <label className="toggle-switch">
                                            <input type="checkbox" id="activo" name="activo" checked={formState.activo} onChange={handleInputChange} />
                                            <span className="slider"></span>
                                        </label>
                                        <label htmlFor="activo">Activo</label>
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" onClick={handleCloseModal} className="btn btn-secondary" disabled={creating || updating}>Cancelar</button>
                                <button type="submit" className="btn btn-primary" disabled={creating || updating}>
                                    {creating || updating ? 'Guardando...' : 'Guardar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
