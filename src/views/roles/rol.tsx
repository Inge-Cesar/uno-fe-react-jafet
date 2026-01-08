import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { Tabla, type Column } from '../../shared/components/Tabla';
import { GET_ALL_ROLES } from '../../graphql/queries/rol.query';
import { CREATE_ROL_MUTATION, UPDATE_ROL_MUTATION, DELETE_ROL_MUTATION } from '../../graphql/mutations/rol.mutation';
import type { Rol, GetAllRolesResponse } from '../../models/rol.type';
import './rol.css';
import { Sidebar } from '../../shared/components/Sidebar';
import { TopBar } from '../../shared/components/Topbar';
import { RequirePermission } from '../../shared/components/RequirePermission';
import { FaEdit, FaTrash, FaShieldAlt } from 'react-icons/fa';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';

const INITIAL_FORM_STATE: Omit<Rol, 'id'> = {
  nombre: '',
  descripcion: '',
};

interface DeleteRolData {
  deleteRol: Pick<Rol, 'id'>;
}

export const RolesPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rolToEdit, setRolToEdit] = useState<Rol | null>(null);
  const [formState, setFormState] = useState(INITIAL_FORM_STATE);
  const navigate = useNavigate();

  const { data, loading, error } = useQuery<GetAllRolesResponse>(GET_ALL_ROLES);

  const [createRol, { loading: creating }] = useMutation(CREATE_ROL_MUTATION, {
    refetchQueries: [{ query: GET_ALL_ROLES }],
  });
  const [updateRol, { loading: updating }] = useMutation(UPDATE_ROL_MUTATION);
  // Cambiamos a refetchQueries para garantizar la actualización de la tabla.
  const [deleteRol] = useMutation<DeleteRolData, { id: number }>(DELETE_ROL_MUTATION, {
    refetchQueries: [{ query: GET_ALL_ROLES }],
  });

  useEffect(() => {
    if (rolToEdit) {
      setFormState({ nombre: rolToEdit.nombre, descripcion: rolToEdit.descripcion });
    } else {
      setFormState(INITIAL_FORM_STATE);
    }
  }, [rolToEdit]);

  const handleOpenModal = (rol?: Rol) => {
    setRolToEdit(rol ?? null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setRolToEdit(null);
    setFormState(INITIAL_FORM_STATE);
  };

  // Definir las columnas para la tabla, incluyendo una para las acciones
  const columns: Column<Rol>[] = [
    { header: 'Nro', cell: (_rol, index) => index + 1 },
    { header: 'Nombre del Rol', accessor: 'nombre' },
    { header: 'Descripción', accessor: 'descripcion' },
    {
      header: 'Acciones',
      // Usamos una función de renderizado personalizada para la celda de acciones
      cell: (rol) => (
        <div className="action-buttons">
          <RequirePermission permission="asignar_permisos_rol">
            <button className="btn-icon btn-permissions" onClick={() => navigate(`/asignar-permisos/${rol.id}`)} title="Asignar Permisos">
              <FaShieldAlt />
            </button>
          </RequirePermission>
          <RequirePermission permission="editar_rol">
            <button className="btn-icon btn-edit" onClick={() => handleOpenModal(rol)} title="Editar Rol">
              <FaEdit />
            </button>
          </RequirePermission>
          <RequirePermission permission="eliminar_rol">
            <button
              className="btn-icon btn-delete"
              onClick={() => handleDelete(parseInt(String(rol.id), 10))}
              title="Eliminar Rol">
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
    const isEditing = rolToEdit !== null;
    const nombreNormalizado = formState.nombre.trim().toLowerCase();

    // Lógica de validación de duplicados
    const esDuplicado = data?.allRoles.some(rol => {
      if (isEditing) {
        // Si estamos editando, el nombre es duplicado si pertenece a OTRO rol.
        return rol.nombre.toLowerCase() === nombreNormalizado && rol.id !== rolToEdit.id;
      }
      // Si estamos creando, es duplicado si cualquier rol ya tiene ese nombre.
      return rol.nombre.toLowerCase() === nombreNormalizado;
    });

    if (esDuplicado) {
      handleCloseModal(); // Cerramos el modal inmediatamente
      Swal.fire({
        title: 'Nombre en uso',
        text: 'Ya existe un rol con ese nombre. Por favor, elige otro.',
        icon: 'error',
      });
      return; // Detenemos la ejecución para no intentar guardar
    }

    try {
      if (isEditing) {
        // Usamos el nombre normalizado para evitar espacios extra
        await updateRol({ variables: { id: rolToEdit.id, ...formState, nombre: formState.nombre.trim() } });
      } else {
        await createRol({ variables: { ...formState, nombre: formState.nombre.trim() } });
      }
      handleCloseModal();
      Swal.fire({
        title: '¡Éxito!',
        text: `El rol se ha ${isEditing ? 'actualizado' : 'creado'} correctamente.`,
        icon: 'success',
        timer: 2000,
        showConfirmButton: false,
      });
    } catch (err) {
      console.error('Error guardando el rol:', err); // Mantenemos el log para depuración
      Swal.fire({
        title: 'Error',
        text: `Hubo un problema al guardar el rol.`,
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
        await deleteRol({ variables: { id } });
        Swal.fire(
          '¡Eliminado!',
          'El rol ha sido eliminado.',
          'success'
        );
      } catch (err) {
        console.error('Error eliminando el rol:', err);
        Swal.fire('Error', 'No se pudo eliminar el rol.', 'error');
      }
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main-content">
        <TopBar />
        <div className="dashboard-page-content">
          <div className="roles-view">
            <div className="roles-header">
              <div>
                <h1 className="roles-title">Gestión de Roles</h1>
                <p className="roles-subtitle">Administra los roles y permisos de los usuarios del sistema.</p>
              </div>
              <div className="roles-actions">
                <RequirePermission permission="crear_rol">
                  <button onClick={() => handleOpenModal()} className="btn btn-primary">
                    Añadir Nuevo Rol
                  </button>
                </RequirePermission>
              </div>
            </div>

            {loading && <p className="loading-message">Cargando roles...</p>}
            {error && <p className="error-message">Error al cargar los roles: {error.message}</p>}
            {!loading && !error && (
              <Tabla columns={columns} data={data?.allRoles ?? []} />
            )}

            {isModalOpen && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <div className="modal-header">
                    <h2>{rolToEdit ? 'Editar Rol' : 'Añadir Nuevo Rol'}</h2>
                    <button onClick={handleCloseModal} className="modal-close-button">&times;</button>
                  </div>
                  <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                      <div className="form-group">
                        <label htmlFor="nombre">Nombre del Rol</label>
                        <input type="text" id="nombre" name="nombre" value={formState.nombre} onChange={handleInputChange} required />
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