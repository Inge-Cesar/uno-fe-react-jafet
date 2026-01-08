import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { Tabla, type Column } from '../../shared/components/Tabla';
import { GET_ALL_EDIFICIOS } from '../../graphql/queries/edificio.query';
import { CREATE_EDIFICIO_MUTATION, UPDATE_EDIFICIO_MUTATION, DELETE_EDIFICIO_MUTATION } from '../../graphql/mutations/edificio.mutation';
import type { Edificio, GetAllEdificiosResponse } from '../../models/edificio.types';
import './edificios.css';
import { Sidebar } from '../../shared/components/Sidebar';
import { TopBar } from '../../shared/components/Topbar';
import { RequirePermission } from '../../shared/components/RequirePermission';
import { FaEdit, FaTrash, FaEye } from 'react-icons/fa';
import Swal from 'sweetalert2';

type FormState = Omit<Edificio, 'id' | 'imagen'>;

const INITIAL_FORM_STATE: FormState = {
  codigo: '',
  nombre: '',
  descripcion: '',
  direccion: '',
  telefono: '',
  emailContacto: '',
  activo: true,
};

export const EdificiosPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [edificioToEdit, setEdificioToEdit] = useState<Edificio | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedEdificioForDetail, setSelectedEdificioForDetail] = useState<Edificio | null>(null);
  const [formState, setFormState] = useState<FormState>(INITIAL_FORM_STATE);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  // Queries y Mutaciones
  const { data, loading, error } = useQuery<GetAllEdificiosResponse>(GET_ALL_EDIFICIOS);
  const [createEdificio, { loading: creating }] = useMutation(CREATE_EDIFICIO_MUTATION, {
    refetchQueries: [{ query: GET_ALL_EDIFICIOS }],
  });
  const [updateEdificio, { loading: updating }] = useMutation(UPDATE_EDIFICIO_MUTATION, {
    refetchQueries: [{ query: GET_ALL_EDIFICIOS }],
  });
  const [deleteEdificio] = useMutation(DELETE_EDIFICIO_MUTATION, {
    refetchQueries: [{ query: GET_ALL_EDIFICIOS }],
  });

  useEffect(() => {
    if (edificioToEdit) {
      setFormState({
        codigo: edificioToEdit.codigo,
        nombre: edificioToEdit.nombre,
        descripcion: edificioToEdit.descripcion,
        direccion: edificioToEdit.direccion,
        telefono: edificioToEdit.telefono,
        emailContacto: edificioToEdit.emailContacto,
        activo: edificioToEdit.activo,
      });
      setImagePreview(edificioToEdit.imagen);
    } else {
      setFormState(INITIAL_FORM_STATE);
      setImagePreview(null);
    }
  }, [edificioToEdit]);

  const handleOpenModal = (edificio?: Edificio) => {
    setEdificioToEdit(edificio ?? null);
    setSelectedEdificioForDetail(null); // Aseguramos que el modo detalle esté desactivado
    setIsModalOpen(true);
  };

  const handleOpenDetailModal = (edificio: Edificio) => {
    setSelectedEdificioForDetail(edificio);
    setIsDetailModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEdificioToEdit(null);
    setFormState(INITIAL_FORM_STATE);
    setImageFile(null);
    setImagePreview(null);
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedEdificioForDetail(null);
  }

  const columns: Column<Edificio>[] = [
    { header: 'Nro', cell: (_, index) => index + 1 },
    { header: 'Imagen', cell: (edificio) => <img src={edificio.imagen ?? 'https://via.placeholder.com/50'} alt={edificio.nombre} className="table-image" /> },
    { header: 'Código', accessor: 'codigo' },
    { header: 'Nombre', accessor: 'nombre' },
    {
      header: 'Estado', cell: (edificio) => (
        <span className={`status-badge ${edificio.activo ? 'status-badge-active' : 'status-badge-inactive'}`}>
          {edificio.activo ? 'Activo' : 'Inactivo'}
        </span>
      )
    },
    {
      header: 'Acciones',
      cell: (edificio) => (
        <div className="action-buttons">
          <RequirePermission permission="ver_edificios">
            <button className="btn-icon btn-view" onClick={() => handleOpenDetailModal(edificio)} title="Ver Detalles">
              <FaEye />
            </button>
          </RequirePermission>
          <RequirePermission permission="editar_edificio">
            <button className="btn-icon btn-edit" onClick={() => handleOpenModal(edificio)} title="Editar Edificio">
              <FaEdit />
            </button>
          </RequirePermission>
          <RequirePermission permission="eliminar_edificio">
            <button className="btn-icon btn-delete" onClick={() => handleDelete(edificio.id)} title="Eliminar Edificio">
              <FaTrash />
            </button>
          </RequirePermission>
        </div>
      ),
    },
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const isCheckbox = type === 'checkbox';
    setFormState(prevState => ({ ...prevState, [name]: isCheckbox ? (e.target as HTMLInputElement).checked : value }));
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
    const isEditing = edificioToEdit !== null;

    try {
      // ========== VALIDACIONES DEL CLIENTE ==========

      // Validar código
      if (!formState.codigo || !formState.codigo.trim()) {
        handleCloseModal();
        Swal.fire('Error de validación', 'El código del edificio es obligatorio.', 'error');
        return;
      }

      if (formState.codigo.length > 50) {
        handleCloseModal();
        Swal.fire('Error de validación', 'El código no puede exceder 50 caracteres.', 'error');
        return;
      }

      const codigoRegex = /^[A-Za-z0-9_-]+$/;
      if (!codigoRegex.test(formState.codigo)) {
        handleCloseModal();
        Swal.fire('Error de validación', 'El código solo puede contener letras, números, guiones y guiones bajos.', 'error');
        return;
      }

      // Validar nombre
      if (!formState.nombre || !formState.nombre.trim()) {
        handleCloseModal();
        Swal.fire('Error de validación', 'El nombre del edificio es obligatorio.', 'error');
        return;
      }

      if (formState.nombre.length > 150) {
        handleCloseModal();
        Swal.fire('Error de validación', 'El nombre no puede exceder 150 caracteres.', 'error');
        return;
      }

      // Validar email si se proporciona
      if (formState.emailContacto && formState.emailContacto.trim()) {
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!emailRegex.test(formState.emailContacto.trim())) {
          handleCloseModal();
          Swal.fire('Error de validación', 'El formato del email no es válido.', 'error');
          return;
        }
      }

      // Validar teléfono si se proporciona
      if (formState.telefono && formState.telefono.trim()) {
        const telefonoRegex = /^[0-9+\-\s()]+$/;
        if (!telefonoRegex.test(formState.telefono.trim())) {
          handleCloseModal();
          Swal.fire('Error de validación', 'El teléfono solo puede contener números, espacios, paréntesis, guiones y el símbolo +.', 'error');
          return;
        }

        if (formState.telefono.trim().length > 20) {
          handleCloseModal();
          Swal.fire('Error de validación', 'El teléfono no puede exceder 20 caracteres.', 'error');
          return;
        }
      }

      // Validar dirección si se proporciona
      if (formState.direccion && formState.direccion.trim().length > 255) {
        handleCloseModal();
        Swal.fire('Error de validación', 'La dirección no puede exceder 255 caracteres.', 'error');
        return;
      }

      // ========== ENVIAR AL BACKEND ==========

      const variables: any = { ...formState };
      if (imageFile) {
        variables.imagen = imageFile;
      }

      let result;
      if (isEditing) {
        result = await updateEdificio({ variables: { id: edificioToEdit!.id, ...variables } });
      } else {
        result = await createEdificio({ variables });
      }

      // Verificar la respuesta del backend
      const mutationName = isEditing ? 'updateEdificio' : 'createEdificio';
      const response = (result.data as any)?.[mutationName];

      if (response?.success) {
        handleCloseModal();
        Swal.fire({
          title: '¡Éxito!',
          text: response.message || `El edificio se ha ${isEditing ? 'actualizado' : 'creado'} correctamente.`,
          icon: 'success',
          timer: 2000,
          showConfirmButton: false,
        });
      } else {
        // Si el backend retorna success: false, cerrar modal y mostrar el mensaje de error
        handleCloseModal();
        Swal.fire('Error', response?.message || 'No se pudo guardar el edificio.', 'error');
      }
    } catch (err: any) {
      console.error('Error guardando el edificio:', err);
      handleCloseModal();
      Swal.fire('Error', err.message || 'Hubo un problema al guardar el edificio.', 'error');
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
        const deleteResult = await deleteEdificio({ variables: { id } });
        const response = (deleteResult.data as any)?.deleteEdificio;

        if (response?.success) {
          Swal.fire({
            title: '¡Eliminado!',
            text: response.message || 'El edificio ha sido eliminado.',
            icon: 'success',
            timer: 2000,
            showConfirmButton: false,
          });
        } else {
          Swal.fire('Error', response?.message || 'No se pudo eliminar el edificio.', 'error');
        }
      } catch (err: any) {
        console.error('Error eliminando el edificio:', err);
        Swal.fire('Error', err.message || 'No se pudo eliminar el edificio.', 'error');
      }
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main-content">
        <TopBar />
        <div className="dashboard-page-content">
          <div className="edificios-view">
            <div className="edificios-header">
              <div>
                <h1 className="edificios-title">Gestión de Edificios</h1>
                <p className="edificios-subtitle">Administra los edificios y sus detalles en el campus.</p>
              </div>
              <div>
                <RequirePermission permission="crear_edificio">
                  <button onClick={() => handleOpenModal()} className="btn btn-primary">
                    Añadir Nuevo Edificio
                  </button>
                </RequirePermission>
              </div>
            </div>

            {loading && <p className="loading-message">Cargando edificios...</p>}
            {error && <p className="error-message">Error al cargar los datos: {error.message}</p>}
            {!loading && !error && (
              <Tabla
                columns={columns}
                data={[...(data?.allEdificios ?? [])].sort((a, b) => {
                  // Ordenar por ID para mantener orden de creación
                  return parseInt(a.id) - parseInt(b.id);
                })}
              />
            )}

            {/* Modal de Detalles del Edificio (Solo Lectura) */}
            {isDetailModalOpen && selectedEdificioForDetail && (
              <div className="modal-overlay" onClick={handleCloseDetailModal}>
                <div className="modal-content modal-details" onClick={(e) => e.stopPropagation()}>
                  <div className="modal-header">
                    <h2>Detalles del Edificio</h2>
                    <button onClick={handleCloseDetailModal} className="modal-close-button">&times;</button>
                  </div>
                  <div className="modal-body">
                    <div className="user-details-container">
                      <img
                        src={selectedEdificioForDetail.imagen ?? 'https://via.placeholder.com/150'}
                        alt={`Foto de ${selectedEdificioForDetail.nombre}`}
                        className="details-image"
                      />
                      <div className="user-details-info">
                        <h3>{selectedEdificioForDetail.nombre}</h3>
                        <p><strong>Código:</strong> {selectedEdificioForDetail.codigo}</p>
                        <p><strong>Estado:</strong> <span className={`status-badge ${selectedEdificioForDetail.activo ? 'status-badge-active' : 'status-badge-inactive'}`}>{selectedEdificioForDetail.activo ? 'Activo' : 'Inactivo'}</span></p>
                        <p><strong>Dirección:</strong> {selectedEdificioForDetail.direccion || 'No especificada'}</p>
                        <p><strong>Teléfono:</strong> {selectedEdificioForDetail.telefono || 'No especificado'}</p>
                        <p><strong>Email:</strong> {selectedEdificioForDetail.emailContacto || 'No especificado'}</p>
                      </div>
                    </div>
                    <div className="description-section">
                      <h4>Descripción</h4>
                      <p>{selectedEdificioForDetail.descripcion || 'No hay descripción disponible.'}</p>
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button type="button" onClick={handleCloseDetailModal} className="btn btn-secondary">Cerrar</button>
                  </div>
                </div>
              </div>
            )}

            {isModalOpen && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <form onSubmit={handleSubmit}>
                    <div className="modal-header">
                      <h2>{edificioToEdit ? 'Editar Edificio' : 'Añadir Nuevo Edificio'}</h2>
                      <button type="button" onClick={handleCloseModal} className="modal-close-button">&times;</button>
                    </div>
                    <div className="modal-body">
                      <div className="image-preview-wrapper">
                        <img src={imagePreview || 'https://via.placeholder.com/150'} alt="Vista previa" className="image-preview" />
                        <label htmlFor="imagen">Cambiar Imagen</label>
                        <input type="file" id="imagen" name="imagen" accept="image/*" onChange={handleImageChange} />
                      </div>
                      <div className="form-grid">
                        <div className="form-group">
                          <label htmlFor="codigo">Código *</label>
                          <input
                            type="text"
                            id="codigo"
                            name="codigo"
                            value={formState.codigo}
                            onChange={handleInputChange}
                            required
                            maxLength={50}
                            pattern="[A-Za-z0-9_-]+"
                            title="Solo letras, números, guiones y guiones bajos"
                          />
                          <small>Máximo 50 caracteres. Solo letras, números, guiones y guiones bajos.</small>
                        </div>
                        <div className="form-group">
                          <label htmlFor="nombre">Nombre *</label>
                          <input
                            type="text"
                            id="nombre"
                            name="nombre"
                            value={formState.nombre}
                            onChange={handleInputChange}
                            required
                            maxLength={150}
                          />
                          <small>Máximo 150 caracteres.</small>
                        </div>
                        <div className="form-group full-width">
                          <label htmlFor="descripcion">Descripción</label>
                          <textarea
                            id="descripcion"
                            name="descripcion"
                            value={formState.descripcion ?? ''}
                            onChange={handleInputChange}
                          ></textarea>
                        </div>
                        <div className="form-group full-width">
                          <label htmlFor="direccion">Dirección</label>
                          <input
                            type="text"
                            id="direccion"
                            name="direccion"
                            value={formState.direccion ?? ''}
                            onChange={handleInputChange}
                            maxLength={255}
                          />
                          <small>Máximo 255 caracteres.</small>
                        </div>
                        <div className="form-group">
                          <label htmlFor="telefono">Teléfono</label>
                          <input
                            type="text"
                            id="telefono"
                            name="telefono"
                            value={formState.telefono ?? ''}
                            onChange={handleInputChange}
                            maxLength={20}
                            pattern="[0-9+\-\s()]+"
                            title="Solo números, espacios, paréntesis, guiones y el símbolo +"
                          />
                          <small>Máximo 20 caracteres. Ej: +591 3 1234567</small>
                        </div>
                        <div className="form-group">
                          <label htmlFor="emailContacto">Email de Contacto</label>
                          <input
                            type="email"
                            id="emailContacto"
                            name="emailContacto"
                            value={formState.emailContacto ?? ''}
                            onChange={handleInputChange}
                          />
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
        </div>
      </main>
    </div>
  );
};