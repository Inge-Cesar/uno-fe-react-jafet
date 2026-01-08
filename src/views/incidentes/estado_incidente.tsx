import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { Tabla, type Column } from '../../shared/components/Tabla';
import { GET_ALL_ESTADOS_INCIDENTE } from '../../graphql/queries/estado_incidente.query';
import {
    CREATE_ESTADO_INCIDENTE_MUTATION,
    UPDATE_ESTADO_INCIDENTE_MUTATION,
    DELETE_ESTADO_INCIDENTE_MUTATION
} from '../../graphql/mutations/estado_incidente.mutations';
import type { EstadoIncidente, GetAllEstadosIncidenteResponse } from '../../models/estado_incidente.types';
import './estado_incidente.css';
import { Sidebar } from '../../shared/components/Sidebar';
import { TopBar } from '../../shared/components/Topbar';
import { RequirePermission } from '../../shared/components/RequirePermission';
import { FaEdit, FaTrash } from 'react-icons/fa';
import Swal from 'sweetalert2';

const INITIAL_FORM_STATE: Omit<EstadoIncidente, 'id'> = {
    nombre: '',
    descripcion: '',
    colorHex: '#000000',
};

interface DeleteEstadoIncidenteData {
    deleteEstadoIncidente: {
        success: boolean;
        message: string;
    };
}

export const EstadoIncidentePage: React.FC = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [estadoToEdit, setEstadoToEdit] = useState<EstadoIncidente | null>(null);
    const [formState, setFormState] = useState(INITIAL_FORM_STATE);

    const { data, loading, error } = useQuery<GetAllEstadosIncidenteResponse>(GET_ALL_ESTADOS_INCIDENTE);

    const [createEstado, { loading: creating }] = useMutation(CREATE_ESTADO_INCIDENTE_MUTATION, {
        refetchQueries: [{ query: GET_ALL_ESTADOS_INCIDENTE }],
    });
    const [updateEstado, { loading: updating }] = useMutation(UPDATE_ESTADO_INCIDENTE_MUTATION);

    const [deleteEstado] = useMutation<DeleteEstadoIncidenteData, { id: number }>(DELETE_ESTADO_INCIDENTE_MUTATION, {
        refetchQueries: [{ query: GET_ALL_ESTADOS_INCIDENTE }],
    });

    useEffect(() => {
        if (estadoToEdit) {
            setFormState({
                nombre: estadoToEdit.nombre,
                descripcion: estadoToEdit.descripcion || '',
                colorHex: estadoToEdit.colorHex
            });
        } else {
            setFormState(INITIAL_FORM_STATE);
        }
    }, [estadoToEdit]);

    const handleOpenModal = (estado?: EstadoIncidente) => {
        setEstadoToEdit(estado ?? null);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEstadoToEdit(null);
        setFormState(INITIAL_FORM_STATE);
    };

    const columns: Column<EstadoIncidente>[] = [
        { header: 'Nro', cell: (_estado, index) => index + 1 },
        { header: 'Nombre', accessor: 'nombre' },
        { header: 'Descripción', accessor: 'descripcion' },
        {
            header: 'Color',
            cell: (estado) => (
                <div className="color-cell">
                    <span
                        className="color-swatch"
                        style={{ backgroundColor: estado.colorHex }}
                        title={estado.colorHex}
                    ></span>
                    {estado.colorHex}
                </div>
            )
        },
        {
            header: 'Acciones',
            cell: (estado) => (
                <div className="action-buttons">
                    <RequirePermission permission="editar_estado_incidente">
                        <button className="btn-icon btn-edit" onClick={() => handleOpenModal(estado)} title="Editar Estado">
                            <FaEdit />
                        </button>
                    </RequirePermission>
                    <RequirePermission permission="eliminar_estado_incidente">
                        <button
                            className="btn-icon btn-delete"
                            onClick={() => handleDelete(estado.id)}
                            title="Eliminar Estado">
                            <FaTrash />
                        </button>
                    </RequirePermission>
                </div>
            ),
        },
    ];

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormState(prevState => ({ ...prevState, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const isEditing = estadoToEdit !== null;
        const nombreNormalizado = formState.nombre.trim().toLowerCase();

        const esDuplicado = data?.allEstadosIncidente.some(estado => {
            if (isEditing) {
                return estado.nombre.toLowerCase() === nombreNormalizado && estado.id !== estadoToEdit.id;
            }
            return estado.nombre.toLowerCase() === nombreNormalizado;
        });

        if (esDuplicado) {
            handleCloseModal();
            Swal.fire({
                title: 'Nombre en uso',
                text: 'Ya existe un estado con ese nombre. Por favor, elige otro.',
                icon: 'error',
            });
            return;
        }

        try {
            if (isEditing) {
                await updateEstado({
                    variables: {
                        id: estadoToEdit.id,
                        ...formState,
                        nombre: formState.nombre.trim()
                    }
                });
            } else {
                await createEstado({
                    variables: {
                        ...formState,
                        nombre: formState.nombre.trim()
                    }
                });
            }
            handleCloseModal();
            Swal.fire({
                title: '¡Éxito!',
                text: `El estado se ha ${isEditing ? 'actualizado' : 'creado'} correctamente.`,
                icon: 'success',
                timer: 2000,
                showConfirmButton: false,
            });
        } catch (err: any) {
            console.error('Error guardando el estado:', err);
            Swal.fire({
                title: 'Error',
                text: err.message || `Hubo un problema al guardar el estado.`,
                icon: 'error',
            });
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
                const { data: deleteData } = await deleteEstado({ variables: { id } });
                if (deleteData?.deleteEstadoIncidente.success) {
                    Swal.fire(
                        '¡Eliminado!',
                        'El estado ha sido eliminado.',
                        'success'
                    );
                } else {
                    Swal.fire('Error', deleteData?.deleteEstadoIncidente.message || 'No se pudo eliminar el estado.', 'error');
                }

            } catch (err) {
                console.error('Error eliminando el estado:', err);
                Swal.fire('Error', 'No se pudo eliminar el estado.', 'error');
            }
        }
    };

    return (
        <div className="dashboard-layout">
            <Sidebar />
            <main className="dashboard-main-content">
                <TopBar />
                <div className="dashboard-page-content">
                    <div className="estado-incidente-view">
                        <div className="estado-incidente-header">
                            <div>
                                <h1 className="estado-incidente-title">Gestión de Estados de Incidente</h1>
                                <p className="estado-incidente-subtitle">Administra los posibles estados de los incidentes.</p>
                            </div>
                            <div className="estado-incidente-actions">
                                <RequirePermission permission="crear_estado_incidente">
                                    <button onClick={() => handleOpenModal()} className="btn btn-primary">
                                        Añadir Nuevo Estado
                                    </button>
                                </RequirePermission>
                            </div>
                        </div>

                        {loading && <p className="loading-message">Cargando estados...</p>}
                        {error && <p className="error-message">Error al cargar los estados: {error.message}</p>}
                        {!loading && !error && (
                            <Tabla columns={columns} data={data?.allEstadosIncidente ?? []} />
                        )}

                        {isModalOpen && (
                            <div className="modal-overlay">
                                <div className="modal-content">
                                    <div className="modal-header">
                                        <h2>{estadoToEdit ? 'Editar Estado' : 'Añadir Nuevo Estado'}</h2>
                                        <button onClick={handleCloseModal} className="modal-close-button">&times;</button>
                                    </div>
                                    <form onSubmit={handleSubmit}>
                                        <div className="modal-body">
                                            <div className="form-grid">
                                                <div className="form-group">
                                                    <label htmlFor="nombre">Nombre</label>
                                                    <input type="text" id="nombre" name="nombre" value={formState.nombre} onChange={handleInputChange} required />
                                                </div>
                                                <div className="form-group">
                                                    <label htmlFor="colorHex">Color</label>
                                                    <div className="color-input-group">
                                                        <input
                                                            type="color"
                                                            id="colorHex_picker"
                                                            name="colorHex"
                                                            value={formState.colorHex}
                                                            onChange={handleInputChange}
                                                        />
                                                        <input
                                                            type="text"
                                                            id="colorHex"
                                                            value={formState.colorHex}
                                                            onChange={handleInputChange}
                                                            name="colorHex"
                                                            pattern="^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                                <div className="form-group full-width">
                                                    <label htmlFor="descripcion">Descripción</label>
                                                    <textarea id="descripcion" name="descripcion" value={formState.descripcion} onChange={handleInputChange}></textarea>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="modal-footer">
                                            <button type="button" onClick={handleCloseModal} className="btn btn-secondary" disabled={creating || updating}>Cancelar</button>
                                            <button type="submit" className="btn btn-primary" disabled={creating || updating}>{creating || updating ? 'Guardando...' : 'Guardar'}</button>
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
