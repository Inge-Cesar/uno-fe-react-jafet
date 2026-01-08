import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { Tabla, type Column } from '../../shared/components/Tabla';
import { GET_ALL_ESTADOS_RESERVA } from '../../graphql/queries/estado_reserva.query';
import { CREATE_ESTADO_RESERVA_MUTATION, UPDATE_ESTADO_RESERVA_MUTATION, DELETE_ESTADO_RESERVA_MUTATION } from '../../graphql/mutations/estado_reserva.mutation';
import type { EstadoReserva, GetAllEstadosReservaResponse } from '../../models/estado_reserva.type';
import './estado_reserva.css';
import { Sidebar } from '../../shared/components/Sidebar';
import { TopBar } from '../../shared/components/Topbar';
import { RequirePermission } from '../../shared/components/RequirePermission';
import { FaEdit, FaTrash } from 'react-icons/fa';
import Swal from 'sweetalert2';

type FormState = Omit<EstadoReserva, 'id'>;

const INITIAL_FORM_STATE: FormState = {
  nombre: '',
  descripcion: '',
  colorHex: '#4CAF50',
};

export const EstadoReservaPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [estadoToEdit, setEstadoToEdit] = useState<EstadoReserva | null>(null);
  const [formState, setFormState] = useState<FormState>(INITIAL_FORM_STATE);

  // Queries y Mutaciones
  const { data, loading, error } = useQuery<GetAllEstadosReservaResponse>(GET_ALL_ESTADOS_RESERVA);
  const [createEstado, { loading: creating }] = useMutation(CREATE_ESTADO_RESERVA_MUTATION, {
    refetchQueries: [{ query: GET_ALL_ESTADOS_RESERVA }],
  });
  const [updateEstado, { loading: updating }] = useMutation(UPDATE_ESTADO_RESERVA_MUTATION, {
    refetchQueries: [{ query: GET_ALL_ESTADOS_RESERVA }],
  });
  const [deleteEstado] = useMutation(DELETE_ESTADO_RESERVA_MUTATION, {
    refetchQueries: [{ query: GET_ALL_ESTADOS_RESERVA }],
  });

  useEffect(() => {
    if (estadoToEdit) {
      setFormState({
        nombre: estadoToEdit.nombre,
        descripcion: estadoToEdit.descripcion,
        colorHex: estadoToEdit.colorHex,
      });
    } else {
      setFormState(INITIAL_FORM_STATE);
    }
  }, [estadoToEdit]);

  const handleOpenModal = (estado?: EstadoReserva) => {
    setEstadoToEdit(estado ?? null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEstadoToEdit(null);
    setFormState(INITIAL_FORM_STATE);
  };

  const columns: Column<EstadoReserva>[] = [
    { header: 'Nro', cell: (_, index) => index + 1 },
    { header: 'Nombre', accessor: 'nombre' },
    { header: 'Color', cell: (item) => (
        <div className="color-cell">
          <span className="color-swatch" style={{ backgroundColor: item.colorHex }}></span>
          {item.colorHex}
        </div>
      )},
    { header: 'Descripción', accessor: 'descripcion' },
    {
      header: 'Acciones',
      cell: (item) => (
        <div className="action-buttons">
          <RequirePermission permission="editar_estado_reserva">
            <button className="btn-icon btn-edit" onClick={() => handleOpenModal(item)} title="Editar Estado">
              <FaEdit />
            </button>
          </RequirePermission>
          <RequirePermission permission="eliminar_estado_reserva">
            <button className="btn-icon btn-delete" onClick={() => handleDelete(item.id)} title="Eliminar Estado">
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

    try {
      const variables: any = { ...formState };

      if (isEditing) {
        await updateEstado({ variables: { id: estadoToEdit!.id, ...variables } });
      } else {
        await createEstado({ variables });
      }

      handleCloseModal();
      Swal.fire('¡Éxito!', `El estado se ha ${isEditing ? 'actualizado' : 'creado'} correctamente.`, 'success');
    } catch (err: any) {
      Swal.fire('Error', err.message || 'Hubo un problema al guardar el estado.', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: "No podrás revertir esta acción. Las reservas que usan este estado pueden causar problemas.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, ¡eliminar!',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        await deleteEstado({ variables: { id } });
        Swal.fire('¡Eliminado!', 'El estado ha sido eliminado.', 'success');
      } catch (err: any) {
        Swal.fire('Error', err.message || 'No se pudo eliminar el estado.', 'error');
      }
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main-content">
        <TopBar />
        <div className="dashboard-page-content">
          <div className="estados-view">
            <div className="estados-header">
              <div>
                <h1 className="estados-title">Gestión de Estados de Reserva</h1>
                <p className="estados-subtitle">Define los diferentes estados que puede tener una reserva (ej. Pendiente, Confirmada).</p>
              </div>
              <div>
                <RequirePermission permission="crear_estado_reserva">
                  <button onClick={() => handleOpenModal()} className="btn btn-primary">
                    Añadir Nuevo Estado
                  </button>
                </RequirePermission>
              </div>
            </div>

            {loading && <p className="loading-message">Cargando estados...</p>}
            {error && <p className="error-message">Error al cargar los datos: {error.message}</p>}
            {!loading && !error && (
              <Tabla columns={columns} data={data?.allEstadosReserva ?? []} />
            )}

            {isModalOpen && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <form onSubmit={handleSubmit}>
                    <div className="modal-header">
                      <h2>{estadoToEdit ? 'Editar Estado' : 'Añadir Nuevo Estado'}</h2>
                      <button type="button" onClick={handleCloseModal} className="modal-close-button">&times;</button>
                    </div>
                    <div className="modal-body">
                      <div className="form-grid">
                        <div className="form-group">
                          <label htmlFor="nombre">Nombre</label>
                          <input type="text" id="nombre" name="nombre" value={formState.nombre} onChange={handleInputChange} required />
                        </div>
                        <div className="form-group">
                          <label htmlFor="color_hex">Color</label>
                          <div className="color-input-group">
                            <input type="color" id="color_hex_picker" value={formState.colorHex} onChange={handleInputChange} name="colorHex" />
                            <input type="text" id="color_hex" name="colorHex" value={formState.colorHex} onChange={handleInputChange} required pattern="^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$" />
                          </div>
                        </div>
                        <div className="form-group full-width">
                          <label htmlFor="descripcion">Descripción</label>
                          <textarea id="descripcion" name="descripcion" value={formState.descripcion ?? ''} onChange={handleInputChange}></textarea>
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
        </div>
      </main>
    </div>
  );
};