import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { Tabla, type Column } from '../../shared/components/Tabla';
import { GET_ALL_USERS } from '../../graphql/queries/usuario.query';
import { GET_ALL_ROLES } from '../../graphql/queries/rol.query';
import { REGISTER_USER_MUTATION, UPDATE_USER_MUTATION, DELETE_USER_MUTATION } from '../../graphql/mutations/usuario.mutation';
import type { Usuario, GetAllUsersResponse } from '../../models/usuario.type';
import type { Rol, GetAllRolesResponse } from '../../models/rol.type';
import './usuario.css';
import { Sidebar } from '../../shared/components/Sidebar';
import { TopBar } from '../../shared/components/Topbar';
import { RequirePermission } from '../../shared/components/RequirePermission';
import { FaEdit, FaTrash, FaEye } from 'react-icons/fa';
import Swal from 'sweetalert2';
import { CARRERA_OPTIONS, getCarreraLabel } from '../../shared/constants/carreras';
import { requiresCarrera } from '../../shared/constants/roles';

type FormState = Omit<Usuario, 'id' | 'rol'> & {
  rolId: string;
  contrasena?: string;
  carrera?: string;
};

const INITIAL_FORM_STATE: FormState = {
  nombre: '',
  apellido: '',
  correo: '',
  cedulaIdentidad: '',
  codigoInstitucional: '',
  imagen: '',
  rolId: '',
  contrasena: '',
  carrera: '',
};

export const UsuariosPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<Usuario | null>(null);
  const [formState, setFormState] = useState<FormState>(INITIAL_FORM_STATE);
  const [selectedUserForDetail, setSelectedUserForDetail] = useState<Usuario | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  // Queries
  const { data: usersData, loading: loadingUsers, error: usersError } = useQuery<GetAllUsersResponse>(GET_ALL_USERS);
  const { data: rolesData } = useQuery<GetAllRolesResponse>(GET_ALL_ROLES);

  // Mutaciones
  const [registerUser, { loading: creating }] = useMutation(REGISTER_USER_MUTATION, {
    refetchQueries: [{ query: GET_ALL_USERS }],
  });
  const [updateUser, { loading: updating }] = useMutation(UPDATE_USER_MUTATION, {
    refetchQueries: [{ query: GET_ALL_USERS }],
  });
  const [deleteUser] = useMutation(DELETE_USER_MUTATION, {
    refetchQueries: [{ query: GET_ALL_USERS }],
  });

  useEffect(() => {
    if (userToEdit) {
      setFormState({
        nombre: userToEdit.nombre,
        apellido: userToEdit.apellido,
        correo: userToEdit.correo,
        cedulaIdentidad: userToEdit.cedulaIdentidad,
        codigoInstitucional: userToEdit.codigoInstitucional,
        imagen: userToEdit.imagen ?? '',
        rolId: userToEdit.rol.id,
        contrasena: '', // La contraseña no se carga por seguridad
        carrera: userToEdit.carrera ?? '',
      });
    } else {
      setFormState(INITIAL_FORM_STATE);
    }
  }, [userToEdit]);

  const handleOpenModal = (user?: Usuario) => {
    setUserToEdit(user ?? null);
    // Previsualiza la imagen existente del usuario o ninguna si es un usuario nuevo.
    // Resetea el archivo de imagen nuevo.
    setImagePreview(user?.imagen ?? null);
    setImageFile(null);
    setIsModalOpen(true);
  };

  const handleOpenDetailModal = (user: Usuario) => {
    setSelectedUserForDetail(user);
    setIsDetailModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setUserToEdit(null);
    setImageFile(null);
    setImagePreview(null);
    setFormState(INITIAL_FORM_STATE);
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false);
    setTimeout(() => {
      setSelectedUserForDetail(null);
    }, 300); // Espera a que la animación de cierre termine
  };

  const columns: Column<Usuario>[] = [
    { header: '#', cell: (_, index) => <span>{index + 1}</span> },
    { header: 'Nombre', cell: (user) => `${user.nombre} ${user.apellido}` },
    { header: 'Correo', accessor: 'correo' },
    { header: 'Cédula', accessor: 'cedulaIdentidad' },
    { header: 'Rol', cell: (user) => user.rol.nombre },
    { header: 'Carrera', cell: (user) => getCarreraLabel(user.carrera) },
    {
      header: 'Acciones',
      cell: (user) => (
        <div className="action-buttons">
          <RequirePermission permission="ver_usuarios">
            <button className="btn-icon btn-view" onClick={() => handleOpenDetailModal(user)} title="Ver Detalles">
              <FaEye />
            </button>
          </RequirePermission>
          <RequirePermission permission="editar_usuario">
            <button className="btn-icon btn-edit" onClick={() => handleOpenModal(user)} title="Editar Usuario">
              <FaEdit />
            </button>
          </RequirePermission>
          <RequirePermission permission="eliminar_usuario">
            <button className="btn-icon btn-delete" onClick={() => handleDelete(user.id)} title="Eliminar Usuario">
              <FaTrash />
            </button>
          </RequirePermission>
        </div>
      ),
    },
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    // Si se cambia el rol, verificar si requiere carrera
    if (name === 'rolId') {
      // Si el nuevo rol no requiere carrera, limpiarla
      if (!requiresCarrera(value)) {
        setFormState(prevState => ({ ...prevState, [name]: value, carrera: '' }));
        return;
      }
    }

    setFormState(prevState => ({ ...prevState, [name]: value }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEditing = userToEdit !== null;

    // Validación de duplicados en el cliente
    // (La lógica existente se mantiene)
    const esDuplicado = usersData?.allUsers.some(user => {
      const mismoCorreo = user.correo.toLowerCase() === formState.correo.trim().toLowerCase();
      const mismaCedula = user.cedulaIdentidad === formState.cedulaIdentidad.trim();
      const mismoCodigo = user.codigoInstitucional === formState.codigoInstitucional.trim();

      if (isEditing) {
        return (mismoCorreo || mismaCedula || mismoCodigo) && user.id !== userToEdit.id;
      }
      return mismoCorreo || mismaCedula || mismoCodigo;
    });

    if (esDuplicado) {
      handleCloseModal(); // Cierra el modal inmediatamente
      Swal.fire('Datos en uso', 'El correo, la cédula o el código institucional ya están registrados.', 'error');
      return;
    }

    try {
      // Prepara las variables para la mutación usando directamente el estado del formulario.
      const variables: any = { ...formState };

      // Elimina la propiedad 'imagen' que contiene la URL (string) para no enviarla.
      delete variables.imagen;

      // Validar Carrera si es Docente o Encargado
      const isCarreraRequired = requiresCarrera(formState.rolId);

      if (isCarreraRequired) {
        if (!variables.carrera || variables.carrera.trim() === '') {
          const selectedRole = rolesData?.allRoles.find(r => r.id === formState.rolId);
          throw new Error(`Debe seleccionar una carrera para el rol ${selectedRole?.nombre}.`);
        }
      } else {
        // Si no es docente ni encargado, asegurar que carrera sea null
        variables.carrera = null;
      }

      if (isEditing) {
        variables.id = userToEdit!.id;
        // Si no se provee una nueva contraseña, se elimina para no actualizarla.
        if (!variables.contrasena) {
          delete variables.contrasena;
        }
        // Si se seleccionó un nuevo archivo, se añade a las variables.
        if (imageFile) {
          variables.imagen = imageFile;
        }
        await updateUser({ variables });
      } else {
        if (!variables.contrasena) {
          throw new Error('La contraseña es obligatoria para nuevos usuarios.');
        }
        // Si se seleccionó un archivo, se añade a las variables.
        if (imageFile) {
          variables.imagen = imageFile;
        }
        await registerUser({ variables });
      }

      handleCloseModal();
      Swal.fire({
        title: '¡Éxito!',
        text: `El usuario se ha ${isEditing ? 'actualizado' : 'creado'} correctamente.`,
        icon: 'success',
        timer: 2000,
        showConfirmButton: false,
      });
    } catch (err: any) {
      console.error('Error guardando el usuario:', err);
      Swal.fire('Error', err.message || 'Hubo un problema al guardar el usuario.', 'error');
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
        await deleteUser({ variables: { id } });
        Swal.fire('¡Eliminado!', 'El usuario ha sido eliminado.', 'success');
      } catch (err: any) {
        console.error('Error eliminando el usuario:', err);
        Swal.fire('Error', err.message || 'No se pudo eliminar el usuario.', 'error');
      }
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main-content">
        <TopBar />
        <div className="dashboard-page-content">
          <div className="usuarios-view">
            <div className="usuarios-header">
              <div>
                <h1 className="usuarios-title">Gestión de Usuarios</h1>
                <p className="usuarios-subtitle">Administra los usuarios del sistema y sus roles.</p>
              </div>
              <div className="roles-actions">
                <RequirePermission permission="crear_usuario">
                  <button onClick={() => handleOpenModal()} className="btn btn-primary">
                    Añadir Nuevo Usuario
                  </button>
                </RequirePermission>
              </div>
            </div>

            {loadingUsers && <p className="loading-message">Cargando usuarios...</p>}
            {usersError && <p className="error-message">Error al cargar los usuarios: {usersError.message}</p>}
            {!loadingUsers && !usersError && (
              <Tabla
                columns={columns}
                data={[...(usersData?.allUsers ?? [])].sort((a, b) => {
                  // Ordenar por ID para mantener orden de creación
                  return parseInt(a.id) - parseInt(b.id);
                })}
              />
            )}

            {/* Modal de Detalles del Usuario */}
            {isDetailModalOpen && selectedUserForDetail && (
              <div className="modal-overlay" onClick={handleCloseDetailModal}>
                <div className="modal-content modal-details" onClick={(e) => e.stopPropagation()}>
                  <div className="modal-header">
                    <h2>Detalles del Usuario</h2>
                    <button onClick={handleCloseDetailModal} className="modal-close-button">&times;</button>
                  </div>
                  <div className="modal-body">
                    <div className="user-details-container">
                      <img
                        src={selectedUserForDetail.imagen ?? 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
                        alt={`Foto de ${selectedUserForDetail.nombre}`}
                        className="user-details-avatar"
                      />
                      <div className="user-details-info">
                        <h3>{selectedUserForDetail.nombre} {selectedUserForDetail.apellido}</h3>
                        <p><strong>Rol:</strong> {selectedUserForDetail.rol.nombre}</p>
                        {requiresCarrera(selectedUserForDetail.rol.id) && (
                          <p><strong>Carrera:</strong> {getCarreraLabel(selectedUserForDetail.carrera)}</p>
                        )}
                        <p><strong>Correo:</strong> {selectedUserForDetail.correo}</p>
                        <p><strong>Cédula:</strong> {selectedUserForDetail.cedulaIdentidad}</p>
                        <p><strong>Código Institucional:</strong> {selectedUserForDetail.codigoInstitucional}</p>
                      </div>
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button type="button" onClick={handleCloseDetailModal} className="btn btn-secondary">
                      Cerrar
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Modal de Creación/Edición de Usuario */}
            {isModalOpen && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <form onSubmit={handleSubmit}>
                    <div className="modal-header">
                      <h2>{userToEdit ? 'Editar Usuario' : 'Añadir Nuevo Usuario'}</h2>
                      <button onClick={handleCloseModal} className="modal-close-button">&times;</button>
                    </div>
                    <div className="modal-body">
                      <div className="form-grid">
                        {/* Contenedor para la previsualización de la imagen */}
                        <div className="form-group image-preview-wrapper">
                          <label>Imagen Actual</label>
                          <img src={imagePreview || formState.imagen || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'} alt="Vista previa" className="image-preview" />
                        </div>

                        <div className="form-group">
                          <label htmlFor="nombre">Nombre</label>
                          <input type="text" id="nombre" name="nombre" value={formState.nombre} onChange={handleInputChange} required />
                        </div>
                        <div className="form-group">
                          <label htmlFor="apellido">Apellido</label>
                          <input type="text" id="apellido" name="apellido" value={formState.apellido} onChange={handleInputChange} required />
                        </div>
                        <div className="form-group">
                          <label htmlFor="correo">Correo Electrónico</label>
                          <input type="email" id="correo" name="correo" value={formState.correo} onChange={handleInputChange} required />
                        </div>
                        <div className="form-group">
                          <label htmlFor="cedulaIdentidad">Cédula de Identidad</label>
                          <input type="text" id="cedulaIdentidad" name="cedulaIdentidad" value={formState.cedulaIdentidad} onChange={handleInputChange} required />
                        </div>
                        <div className="form-group">
                          <label htmlFor="codigoInstitucional">Código Institucional</label>
                          <input type="text" id="codigoInstitucional" name="codigoInstitucional" value={formState.codigoInstitucional} onChange={handleInputChange} required />
                        </div>
                        <div className="form-group">
                          <label htmlFor="rolId">Rol</label>
                          <select id="rolId" name="rolId" value={formState.rolId} onChange={handleInputChange} required>
                            <option value="" disabled>Selecciona un rol</option>
                            {rolesData?.allRoles.map((rol: Rol) => (
                              <option key={rol.id} value={rol.id}>{rol.nombre}</option>
                            ))}
                          </select>
                        </div>

                        {/* Campo Carrera para Docente y Encargado */}
                        {requiresCarrera(formState.rolId) && (
                          <div className="form-group">
                            <label htmlFor="carrera">Carrera</label>
                            <select id="carrera" name="carrera" value={formState.carrera} onChange={handleInputChange} required>
                              <option value="" disabled>Selecciona una carrera</option>
                              {CARRERA_OPTIONS.map(option => (
                                <option key={option.value} value={option.value}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        <div className="form-group">
                          <label htmlFor="imagen-upload">Cambiar Imagen de Perfil</label>
                          <input type="file" id="imagen-upload" name="imagen-upload" accept="image/*" onChange={handleImageChange} />
                        </div>
                        <div className="form-group">
                          <label htmlFor="contrasena">Contraseña</label>
                          <input
                            type="password"
                            id="contrasena"
                            name="contrasena"
                            value={formState.contrasena}
                            onChange={handleInputChange}
                            placeholder={userToEdit ? 'Dejar en blanco para no cambiar' : ''}
                            required={!userToEdit}
                          />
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
