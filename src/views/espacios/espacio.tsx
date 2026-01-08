import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { Tabla, type Column } from '../../shared/components/Tabla';
import { GET_ALL_ESPACIOS } from '../../graphql/queries/espacio.query';
import { GET_ALL_EDIFICIOS } from '../../graphql/queries/edificio.query';
import { GET_ALL_TIPOS_ESPACIO } from '../../graphql/queries/tipo_espacio.query';
import { CREATE_ESPACIO_MUTATION, UPDATE_ESPACIO_MUTATION, DELETE_ESPACIO_MUTATION } from '../../graphql/mutations/espacio.mutations';
import type { Espacio, GetAllEspaciosResponse } from '../../models/espacio.types';
import type { Edificio, GetAllEdificiosResponse } from '../../models/edificio.types';
import type { TipoEspacio, GetAllTiposEspacioResponse } from '../../models/tipo_espacio.types';
import './espacios.css';
import { Sidebar } from '../../shared/components/Sidebar';
import { TopBar } from '../../shared/components/Topbar';
import { RequirePermission } from '../../shared/components/RequirePermission';
import { FaEdit, FaTrash, FaEye } from 'react-icons/fa';
import Swal from 'sweetalert2';

type FormState = Omit<Espacio, 'id' | 'edificio' | 'tipoEspacio' | 'imagen'> & {
  edificioId: string; // Usado para el select del formulario
  tipoEspacioId: string;
};

const INITIAL_FORM_STATE: FormState = {
  nombre: '',
  codigo: '',
  descripcion: '',
  capacidad: 0,
  piso: '',
  horarioInicio: '08:00',
  horarioFin: '18:00',
  anticipacionMinDias: 1,
  activo: true,
  edificioId: '',
  tipoEspacioId: '',
};

export const EspaciosPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [espacioToEdit, setEspacioToEdit] = useState<Espacio | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedEspacioForDetail, setSelectedEspacioForDetail] = useState<Espacio | null>(null); // Para el modal de solo lectura
  const [formState, setFormState] = useState<FormState>(INITIAL_FORM_STATE);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [selectedEdificioFilter, setSelectedEdificioFilter] = useState<string>(''); // Filtro por edificio

  // Queries
  const { data, loading, error } = useQuery<GetAllEspaciosResponse>(GET_ALL_ESPACIOS);
  const { data: edificiosData } = useQuery<GetAllEdificiosResponse>(GET_ALL_EDIFICIOS);
  const { data: tiposEspacioData } = useQuery<GetAllTiposEspacioResponse>(GET_ALL_TIPOS_ESPACIO);

  // Mutaciones
  const [createEspacio, { loading: creating }] = useMutation(CREATE_ESPACIO_MUTATION, {
    refetchQueries: [{ query: GET_ALL_ESPACIOS }],
  });
  const [updateEspacio, { loading: updating }] = useMutation(UPDATE_ESPACIO_MUTATION, {
    refetchQueries: [{ query: GET_ALL_ESPACIOS }],
  });
  const [deleteEspacio] = useMutation(DELETE_ESPACIO_MUTATION, {
    refetchQueries: [{ query: GET_ALL_ESPACIOS }],
  });

  useEffect(() => {
    if (espacioToEdit) {
      setFormState({
        nombre: espacioToEdit.nombre,
        codigo: espacioToEdit.codigo,
        descripcion: espacioToEdit.descripcion,
        capacidad: espacioToEdit.capacidad,
        piso: espacioToEdit.piso,
        horarioInicio: espacioToEdit.horarioInicio,
        horarioFin: espacioToEdit.horarioFin,
        anticipacionMinDias: espacioToEdit.anticipacionMinDias,
        activo: espacioToEdit.activo,
        edificioId: espacioToEdit.edificio.id,
        tipoEspacioId: espacioToEdit.tipoEspacio.id,
      });
      setImagePreview(espacioToEdit.imagen);
    } else {
      setFormState(INITIAL_FORM_STATE);
      setImagePreview(null);
    }
  }, [espacioToEdit]);

  const handleOpenModal = (espacio?: Espacio) => {
    setEspacioToEdit(espacio ?? null);
    setSelectedEspacioForDetail(null); // Aseguramos que el modo detalle esté desactivado
    setIsModalOpen(true);
  };

  const handleOpenDetailModal = (espacio: Espacio) => {
    setSelectedEspacioForDetail(espacio);
    setIsDetailModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEspacioToEdit(null);
    setFormState(INITIAL_FORM_STATE);
    setImageFile(null);
    setImagePreview(null);
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedEspacioForDetail(null);
  };

  const columns: Column<Espacio>[] = [
    { header: 'Nro', cell: (_, index) => index + 1 },
    { header: 'Nombre', accessor: 'nombre' },
    { header: 'Código', accessor: 'codigo' },
    { header: 'Edificio', cell: (espacio) => espacio.edificio.nombre },
    { header: 'Tipo', cell: (espacio) => espacio.tipoEspacio.nombre },
    { header: 'Capacidad', accessor: 'capacidad' },
    { header: 'Piso', accessor: 'piso' },
    {
      header: 'Estado', cell: (espacio) => (
        <span className={`status-badge ${espacio.activo ? 'status-badge-active' : 'status-badge-inactive'}`}>
          {espacio.activo ? 'Activo' : 'Inactivo'}
        </span>
      )
    },
    {
      header: 'Acciones',
      cell: (espacio) => (
        <div className="action-buttons">
          <RequirePermission permission="ver_espacios">
            <button className="btn-icon btn-view" onClick={() => handleOpenDetailModal(espacio)} title="Ver Detalles">
              <FaEye />
            </button>
          </RequirePermission>
          <RequirePermission permission="editar_espacio">
            <button className="btn-icon btn-edit" onClick={() => handleOpenModal(espacio)} title="Editar Espacio">
              <FaEdit />
            </button>
          </RequirePermission>
          <RequirePermission permission="eliminar_espacio">
            <button className="btn-icon btn-delete" onClick={() => handleDelete(espacio.id)} title="Eliminar Espacio">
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

    setFormState(prevState => ({
      ...prevState,
      [name]: isCheckbox ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => { setImagePreview(reader.result as string); };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEditing = espacioToEdit !== null;

    // Validación de duplicados en el cliente por el campo 'codigo'
    const codigoNormalizado = formState.codigo.trim().toLowerCase();
    const esDuplicado = data?.allEspacios.some(espacio => {
      if (isEditing) {
        // Si estamos editando, es duplicado si el código pertenece a OTRO espacio.
        return espacio.codigo.toLowerCase() === codigoNormalizado && espacio.id !== espacioToEdit!.id;
      }
      // Si estamos creando, es duplicado si cualquier espacio ya tiene ese código.
      return espacio.codigo.toLowerCase() === codigoNormalizado;
    });

    if (esDuplicado) {
      handleCloseModal(); // Cierra el modal antes de mostrar la alerta.
      Swal.fire('Código en uso', 'Ya existe un espacio con ese código. Por favor, elige otro.', 'error');
      return;
    }

    try {
      // Prepara las variables base para la mutación.
      const variables: any = { ...formState };
      variables.capacidad = parseInt(String(variables.capacidad), 10);
      variables.anticipacionMinDias = parseInt(String(variables.anticipacionMinDias), 10);
      if (imageFile) {
        variables.imagen = imageFile;
      }

      if (isEditing) {
        await updateEspacio({ variables: { id: espacioToEdit!.id, ...variables } });
      } else {
        await createEspacio({ variables });
      }

      handleCloseModal();
      Swal.fire('¡Éxito!', `El espacio se ha ${isEditing ? 'actualizado' : 'creado'} correctamente.`, 'success');
    } catch (err: any) {
      Swal.fire('Error', err.message || 'Hubo un problema al guardar el espacio.', 'error');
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
        await deleteEspacio({ variables: { id } });
        Swal.fire('¡Eliminado!', 'El espacio ha sido eliminado.', 'success');
      } catch (err: any) {
        Swal.fire('Error', err.message || 'No se pudo eliminar el espacio.', 'error');
      }
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main-content">
        <TopBar />
        <div className="dashboard-page-content">
          <div className="espacios-view">
            <div className="espacios-header">
              <div>
                <h1 className="espacios-title">Gestión de Espacios</h1>
                <p className="espacios-subtitle">Administra los espacios físicos, sus horarios y capacidades.</p>
              </div>
              <div>
                <RequirePermission permission="crear_espacio">
                  <button onClick={() => handleOpenModal()} className="btn btn-primary">
                    Añadir Nuevo Espacio
                  </button>
                </RequirePermission>
              </div>
            </div>

            {/* Filtro por Edificio */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div className="form-group" style={{ maxWidth: '300px' }}>
                <label htmlFor="edificioFilter">Filtrar por Edificio</label>
                <select
                  id="edificioFilter"
                  value={selectedEdificioFilter}
                  onChange={(e) => setSelectedEdificioFilter(e.target.value)}
                >
                  <option value="">Todos los edificios</option>
                  {edificiosData?.allEdificios.map((edificio: Edificio) => (
                    <option key={edificio.id} value={edificio.id}>{edificio.nombre}</option>
                  ))}
                </select>
              </div>
            </div>

            {loading && <p className="loading-message">Cargando espacios...</p>}
            {error && <p className="error-message">Error al cargar los datos: {error.message}</p>}
            {!loading && !error && (
              <Tabla
                columns={columns}
                data={[...(data?.allEspacios ?? [])]
                  .filter(espacio => {
                    // Filtrar por edificio si hay uno seleccionado
                    if (selectedEdificioFilter) {
                      return espacio.edificio.id === selectedEdificioFilter;
                    }
                    return true;
                  })
                  .sort((a, b) => {
                    // Ordenar por ID para mantener orden de creación
                    return parseInt(a.id) - parseInt(b.id);
                  })}
              />
            )}

            {/* Modal de Detalles del Espacio (Solo Lectura) */}
            {isDetailModalOpen && selectedEspacioForDetail && (
              <div className="modal-overlay" onClick={handleCloseDetailModal}>
                <div className="modal-content modal-details" onClick={(e) => e.stopPropagation()}>
                  <div className="modal-header">
                    <h2>Detalles del Espacio</h2>
                    <button onClick={handleCloseDetailModal} className="modal-close-button">&times;</button>
                  </div>
                  <div className="modal-body">
                    <div className="details-grid">
                      <div className="details-info-section">
                        <h3>{selectedEspacioForDetail.nombre}</h3>
                        <p><strong>Código:</strong> {selectedEspacioForDetail.codigo}</p>
                        <p><strong>Edificio:</strong> {selectedEspacioForDetail.edificio.nombre}</p>
                        {selectedEspacioForDetail.imagen && <img src={selectedEspacioForDetail.imagen} alt={selectedEspacioForDetail.nombre} className="details-image" />}
                        <p><strong>Tipo:</strong> {selectedEspacioForDetail.tipoEspacio.nombre}</p>
                        <p><strong>Piso:</strong> {selectedEspacioForDetail.piso}</p>
                        <p><strong>Capacidad:</strong> {selectedEspacioForDetail.capacidad} personas</p>
                        <p><strong>Horario:</strong> {selectedEspacioForDetail.horarioInicio} - {selectedEspacioForDetail.horarioFin}</p>
                        <p><strong>Anticipación Mínima:</strong> {selectedEspacioForDetail.anticipacionMinDias} día(s)</p>
                        <p><strong>Estado:</strong> <span className={`status-badge ${selectedEspacioForDetail.activo ? 'status-badge-active' : 'status-badge-inactive'}`}>{selectedEspacioForDetail.activo ? 'Activo' : 'Inactivo'}</span></p>
                      </div>
                      <div className="details-description-section">
                        <h4>Descripción</h4>
                        <p>{selectedEspacioForDetail.descripcion || 'No hay descripción disponible.'}</p>
                      </div>
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button type="button" onClick={handleCloseDetailModal} className="btn btn-secondary">Cerrar</button>
                  </div>
                </div>
              </div>
            )}

            {isModalOpen && !selectedEspacioForDetail && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <form onSubmit={handleSubmit}>
                    <div className="modal-header">
                      <h2>{espacioToEdit ? 'Editar Espacio' : 'Añadir Nuevo Espacio'}</h2>
                      <button type="button" onClick={handleCloseModal} className="modal-close-button">&times;</button>
                    </div>
                    <div className="modal-body">
                      <div className="form-grid">
                        <div className="form-group">
                          <label htmlFor="nombre">Nombre del Espacio</label>
                          <input type="text" id="nombre" name="nombre" value={formState.nombre} onChange={handleInputChange} required />
                        </div>
                        <div className="form-group">
                          <label htmlFor="codigo">Código</label>
                          <input type="text" id="codigo" name="codigo" value={formState.codigo} onChange={handleInputChange} required />
                        </div>
                        <div className="form-group">
                          <label>Imagen</label>
                          <div className="image-preview-wrapper">
                            <img src={imagePreview || 'https://via.placeholder.com/150'} alt="Vista previa" className="image-preview" />
                            <label htmlFor="imagen" className="btn-change-image">Cambiar</label>
                            <input type="file" id="imagen" name="imagen" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
                          </div>
                        </div>
                        <div className="form-group">
                          <label htmlFor="edificioId">Edificio</label>
                          <select id="edificioId" name="edificioId" value={formState.edificioId} onChange={handleInputChange} required>
                            <option value="" disabled>Selecciona un edificio</option>
                            {edificiosData?.allEdificios.map((edificio: Edificio) => (
                              <option key={edificio.id} value={edificio.id}>{edificio.nombre}</option>
                            ))}
                          </select>
                        </div>
                        <div className="form-group">
                          <label htmlFor="tipoEspacioId">Tipo de Espacio</label>
                          <select id="tipoEspacioId" name="tipoEspacioId" value={formState.tipoEspacioId} onChange={handleInputChange} required>
                            <option value="" disabled>Selecciona un tipo</option>
                            {tiposEspacioData?.allTiposEspacio.map((tipo: TipoEspacio) => (
                              <option key={tipo.id} value={tipo.id}>{tipo.nombre}</option>
                            ))}
                          </select>
                        </div>
                        <div className="form-group">
                          <label htmlFor="capacidad">Capacidad</label>
                          <input type="number" id="capacidad" name="capacidad" value={formState.capacidad} onChange={handleInputChange} required min="0" />
                        </div>
                        <div className="form-group">
                          <label htmlFor="piso">Piso</label>
                          <input type="text" id="piso" name="piso" value={formState.piso} onChange={handleInputChange} required />
                        </div>
                        <div className="form-group">
                          <label htmlFor="horarioInicio">Horario de Inicio</label>
                          <input type="time" id="horarioInicio" name="horarioInicio" value={formState.horarioInicio} onChange={handleInputChange} required />
                        </div>
                        <div className="form-group">
                          <label htmlFor="horarioFin">Horario de Fin</label>
                          <input type="time" id="horarioFin" name="horarioFin" value={formState.horarioFin} onChange={handleInputChange} required />
                        </div>
                        <div className="form-group full-width">
                          <label htmlFor="descripcion">Descripción</label>
                          <textarea id="descripcion" name="descripcion" value={formState.descripcion ?? ''} onChange={handleInputChange}></textarea>
                        </div>
                        <div className="form-group">
                          <label htmlFor="anticipacionMinDias">Anticipación Mínima (días)</label>
                          <input type="number" id="anticipacionMinDias" name="anticipacionMinDias" value={formState.anticipacionMinDias} onChange={handleInputChange} required min="0" />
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