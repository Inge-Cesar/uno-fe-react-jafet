import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { Tabla, type Column } from '../../shared/components/Tabla';
import { GET_ALL_TIPOS_ESPACIO } from '../../graphql/queries/tipo_espacio.query';
import { CREATE_TIPO_ESPACIO_MUTATION, UPDATE_TIPO_ESPACIO_MUTATION, DELETE_TIPO_ESPACIO_MUTATION } from '../../graphql/mutations/tipo_espacio.mutations';
import type { TipoEspacio, GetAllTiposEspacioResponse } from '../../models/tipo_espacio.types';
import './tipo_espacio.css';
import { Sidebar } from '../../shared/components/Sidebar';
import { TopBar } from '../../shared/components/Topbar';
import { RequirePermission } from '../../shared/components/RequirePermission';
import { FaEdit, FaTrash } from 'react-icons/fa';
import Swal from 'sweetalert2';

const INITIAL_FORM_STATE: Omit<TipoEspacio, 'id'> = {
  nombre: '',
  descripcion: '',
};

export const TiposEspacioPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tipoEspacioToEdit, setTipoEspacioToEdit] = useState<TipoEspacio | null>(null);
  const [formState, setFormState] = useState(INITIAL_FORM_STATE);

  const { data, loading, error, refetch } = useQuery<GetAllTiposEspacioResponse>(GET_ALL_TIPOS_ESPACIO);

  const [createTipoEspacio, { loading: creating }] = useMutation(CREATE_TIPO_ESPACIO_MUTATION, {
    refetchQueries: [{ query: GET_ALL_TIPOS_ESPACIO }],
  });
  const [updateTipoEspacio, { loading: updating }] = useMutation(UPDATE_TIPO_ESPACIO_MUTATION);
  const [deleteTipoEspacio] = useMutation(DELETE_TIPO_ESPACIO_MUTATION, {
    refetchQueries: [{ query: GET_ALL_TIPOS_ESPACIO }],
  });

  useEffect(() => {
    if (tipoEspacioToEdit) {
      setFormState({ nombre: tipoEspacioToEdit.nombre, descripcion: tipoEspacioToEdit.descripcion });
    } else {
      setFormState(INITIAL_FORM_STATE);
    }
  }, [tipoEspacioToEdit]);

  const handleOpenModal = (tipoEspacio?: TipoEspacio) => {
    setTipoEspacioToEdit(tipoEspacio ?? null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTipoEspacioToEdit(null);
    setFormState(INITIAL_FORM_STATE);
  };

  const columns: Column<TipoEspacio>[] = [
    { header: 'Nro', cell: (_, index) => index + 1 },
    { header: 'Nombre', accessor: 'nombre' },
    { header: 'Descripción', accessor: 'descripcion' },
    {
      header: 'Acciones',
      cell: (tipoEspacio) => (
        <div className="action-buttons">
          <RequirePermission permission="editar_tipo_espacio">
            <button className="btn-icon btn-edit" onClick={() => handleOpenModal(tipoEspacio)} title="Editar Tipo de Espacio">
              <FaEdit />
            </button>
          </RequirePermission>
          <RequirePermission permission="eliminar_tipo_espacio">
            <button className="btn-icon btn-delete" onClick={() => handleDelete(tipoEspacio.id)} title="Eliminar Tipo de Espacio">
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
    const isEditing = tipoEspacioToEdit !== null;
    const nombreNormalizado = formState.nombre.trim().toLowerCase();

    const esDuplicado = data?.allTiposEspacio.some(te => {
      if (isEditing) {
        return te.nombre.toLowerCase() === nombreNormalizado && te.id !== tipoEspacioToEdit.id;
      }
      return te.nombre.toLowerCase() === nombreNormalizado;
    });

    if (esDuplicado) {
      handleCloseModal();
      Swal.fire('Nombre en uso', 'Ya existe un tipo de espacio con ese nombre.', 'error');
      return;
    }

    try {
      const variables = { ...formState, nombre: formState.nombre.trim() };
      if (isEditing) {
        await updateTipoEspacio({ variables: { id: tipoEspacioToEdit.id, ...variables } });
      } else {
        await createTipoEspacio({ variables });
      }
      await refetch();
      handleCloseModal();
      Swal.fire('¡Éxito!', `El tipo de espacio se ha ${isEditing ? 'actualizado' : 'creado'} correctamente.`, 'success');
    } catch (err: any) {
      Swal.fire('Error', err.message || 'Hubo un problema al guardar el tipo de espacio.', 'error');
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
        await deleteTipoEspacio({ variables: { id } });
        Swal.fire('¡Eliminado!', 'El tipo de espacio ha sido eliminado.', 'success');
      } catch (err: any) {
        Swal.fire('Error', err.message || 'No se pudo eliminar el tipo de espacio.', 'error');
      }
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main-content">
        <TopBar />
        <div className="dashboard-page-content">
          <div className="tipos-espacio-view">
            <div className="tipos-espacio-header">
              <div>
                <h1 className="tipos-espacio-title">Gestión de Tipos de Espacio</h1>
                <p className="tipos-espacio-subtitle">Crea, edita y elimina los tipos de espacios físicos disponibles.</p>
              </div>
              <div className="roles-actions">
                <RequirePermission permission="crear_tipo_espacio">
                  <button onClick={() => handleOpenModal()} className="btn btn-primary">
                    Añadir Nuevo Tipo
                  </button>
                </RequirePermission>
              </div>
            </div>

            {loading && <p className="loading-message">Cargando tipos de espacio...</p>}
            {error && <p className="error-message">Error al cargar los datos: {error.message}</p>}
            {!loading && !error && (
              <Tabla columns={columns} data={data?.allTiposEspacio ?? []} />
            )}

            {isModalOpen && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <form onSubmit={handleSubmit}>
                    <div className="modal-header">
                      <h2>{tipoEspacioToEdit ? 'Editar Tipo de Espacio' : 'Añadir Nuevo Tipo de Espacio'}</h2>
                      <button type="button" onClick={handleCloseModal} className="modal-close-button">&times;</button>
                    </div>
                    <div className="modal-body">
                      <div className="form-group">
                        <label htmlFor="nombre">Nombre</label>
                        <input type="text" id="nombre" name="nombre" value={formState.nombre} onChange={handleInputChange} required />
                      </div>
                      <div className="form-group">
                        <label htmlFor="descripcion">Descripción (Opcional)</label>
                        <textarea id="descripcion" name="descripcion" value={formState.descripcion ?? ''} onChange={handleInputChange}></textarea>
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