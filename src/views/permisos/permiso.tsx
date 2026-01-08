import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { Tabla, type Column } from '../../shared/components/Tabla';
import { GET_ALL_PERMISOS } from '../../graphql/queries/permiso.query';
import { CREATE_PERMISO_MUTATION, UPDATE_PERMISO_MUTATION, DELETE_PERMISO_MUTATION } from '../../graphql/mutations/permiso.mutation';
import type { Permiso, GetAllPermisosResponse } from '../../models/permiso.type';
import './permiso.css';
import { Sidebar } from '../../shared/components/Sidebar';
import { TopBar } from '../../shared/components/Topbar';
import { RequirePermission } from '../../shared/components/RequirePermission';
import { FaEdit, FaTrash } from 'react-icons/fa';
import Swal from 'sweetalert2';

const INITIAL_FORM_STATE: Omit<Permiso, 'id'> = {
  nombre: '',
  codename: '',
  descripcion: '',
};

export const PermisosPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [permisoToEdit, setPermisoToEdit] = useState<Permiso | null>(null);
  const [formState, setFormState] = useState(INITIAL_FORM_STATE);

  const { data, loading, error } = useQuery<GetAllPermisosResponse>(GET_ALL_PERMISOS);

  const [createPermiso, { loading: creating }] = useMutation(CREATE_PERMISO_MUTATION, {
    refetchQueries: [{ query: GET_ALL_PERMISOS }],
  });
  const [updatePermiso, { loading: updating }] = useMutation(UPDATE_PERMISO_MUTATION, {
    refetchQueries: [{ query: GET_ALL_PERMISOS }],
  });
  const [deletePermiso] = useMutation(DELETE_PERMISO_MUTATION, {
    refetchQueries: [{ query: GET_ALL_PERMISOS }],
  });

  useEffect(() => {
    if (permisoToEdit) {
      setFormState({
        nombre: permisoToEdit.nombre,
        codename: permisoToEdit.codename,
        descripcion: permisoToEdit.descripcion,
      });
    } else {
      setFormState(INITIAL_FORM_STATE);
    }
  }, [permisoToEdit]);

  const handleOpenModal = (permiso?: Permiso) => {
    setPermisoToEdit(permiso ?? null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setPermisoToEdit(null);
    setFormState(INITIAL_FORM_STATE);
  };

  const columns: Column<Permiso>[] = [
    { header: '#', cell: (_, index) => <span>{index + 1}</span> },
    { header: 'Nombre del Permiso', accessor: 'nombre' },
    { header: 'Código', accessor: 'codename' },
    { header: 'Descripción', accessor: 'descripcion' },
    {
      header: 'Acciones',
      cell: (permiso) => (
        <div className="action-buttons">
          <RequirePermission permission="editar_permiso">
            <button className="btn-icon btn-edit" onClick={() => handleOpenModal(permiso)}>
              <FaEdit />
            </button>
          </RequirePermission>
          <RequirePermission permission="eliminar_permiso">
            <button className="btn-icon btn-delete" onClick={() => handleDelete(permiso.id)}>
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
    const isEditing = permisoToEdit !== null;
    const nombreNormalizado = formState.nombre.trim().toLowerCase();
    const codigoNormalizado = formState.codename.trim().toLowerCase();

    const esDuplicado = data?.allPermisos.some(p => {
      const mismoNombre = p.nombre.toLowerCase() === nombreNormalizado;
      const mismoCodigo = p.codename.toLowerCase() === codigoNormalizado;
      if (isEditing) {
        return (mismoNombre || mismoCodigo) && p.id !== permisoToEdit.id;
      }
      return mismoNombre || mismoCodigo;
    });

    if (esDuplicado) {
      handleCloseModal();
      Swal.fire({
        title: 'Datos en uso',
        text: 'Ya existe un permiso con ese nombre o código. Por favor, elige otros.',
        icon: 'error',
      });
      return;
    }

    try {
      const variables = {
        nombre: formState.nombre.trim(),
        codename: formState.codename.trim(),
        descripcion: formState.descripcion,
      };

      if (isEditing) {
        await updatePermiso({ variables: { id: permisoToEdit.id, ...variables } });
      } else {
        await createPermiso({ variables });
      }
      handleCloseModal();
      Swal.fire({
        title: '¡Éxito!',
        text: `El permiso se ha ${isEditing ? 'actualizado' : 'creado'} correctamente.`,
        icon: 'success',
        timer: 2000,
        showConfirmButton: false,
      });
    } catch (err: any) {
      console.error('Error guardando el permiso:', err);
      Swal.fire({
        title: 'Error',
        text: err.message || 'Hubo un problema al guardar el permiso.',
        icon: 'error',
      });
    }
  };

  const handleDelete = async (id: string) => {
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
        await deletePermiso({ variables: { id } });
        Swal.fire('¡Eliminado!', 'El permiso ha sido eliminado.', 'success');
      } catch (err: any) {
        console.error('Error eliminando el permiso:', err);
        Swal.fire('Error', err.message || 'No se pudo eliminar el permiso.', 'error');
      }
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main-content">
        <TopBar />
        <div className="dashboard-page-content">
          <div className="permisos-view">
            <div className="permisos-header">
              <div>
                <h1 className="permisos-title">Gestión de Permisos</h1>
                <p className="permisos-subtitle">Administra los permisos detallados del sistema.</p>
              </div>
              <div className="roles-actions">
                <RequirePermission permission="crear_permiso">
                  <button onClick={() => handleOpenModal()} className="btn btn-primary">
                    Añadir Nuevo Permiso
                  </button>
                </RequirePermission>
              </div>
            </div>

            {loading && <p className="loading-message">Cargando permisos...</p>}
            {error && <p className="error-message">Error al cargar los permisos: {error.message}</p>}
            {!loading && !error && (
              <Tabla columns={columns} data={data?.allPermisos ?? []} />
            )}

            {isModalOpen && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <div className="modal-header">
                    <h2>{permisoToEdit ? 'Editar Permiso' : 'Añadir Nuevo Permiso'}</h2>
                    <button onClick={handleCloseModal} className="modal-close-button">&times;</button>
                  </div>
                  <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                      <div className="form-group">
                        <label htmlFor="nombre">Nombre del Permiso</label>
                        <input type="text" id="nombre" name="nombre" value={formState.nombre} onChange={handleInputChange} required />
                      </div>
                      <div className="form-group">
                        <label htmlFor="codename">Código</label>
                        <input type="text" id="codename" name="codename" value={formState.codename} onChange={handleInputChange} required />
                      </div>
                      <div className="form-group">
                        <label htmlFor="descripcion">Descripción</label>
                        <textarea id="descripcion" name="descripcion" value={formState.descripcion ?? ''} onChange={handleInputChange}></textarea>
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