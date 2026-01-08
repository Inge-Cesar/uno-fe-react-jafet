import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { Tabla, type Column } from '../../shared/components/Tabla';
import { GET_ALL_HORARIOS_ESPACIO } from '../../graphql/queries/horario_espacio.query';
import { GET_ALL_ESPACIOS } from '../../graphql/queries/espacio.query';
import { CREATE_HORARIO_ESPACIO_MUTATION, UPDATE_HORARIO_ESPACIO_MUTATION, DELETE_HORARIO_ESPACIO_MUTATION } from '../../graphql/mutations/horario_espacio.mutation';
import type { HorarioEspacio, GetAllHorariosEspacioResponse } from '../../models/horario_espacio.types';
import type { Espacio, GetAllEspaciosResponse } from '../../models/espacio.types';
import './horario_espacio.css';
import { Sidebar } from '../../shared/components/Sidebar';
import { TopBar } from '../../shared/components/Topbar';
import { RequirePermission } from '../../shared/components/RequirePermission';
import { FaEdit, FaTrash } from 'react-icons/fa';
import Swal from 'sweetalert2';

type FormState = Omit<HorarioEspacio, 'id' | 'espacio' | 'diaSemanaDisplay'> & {
  espacioId: string; // Este campo es para el select del formulario
};

const DIA_SEMANA_OPTIONS = [
  { value: 0, label: 'Lunes' },
  { value: 1, label: 'Martes' },
  { value: 2, label: 'Miercoles' },
  { value: 3, label: 'Jueves' },
  { value: 4, label: 'Viernes' },
  { value: 5, label: 'Sabado' },
  { value: 6, label: 'Domingo' },
];

const INITIAL_FORM_STATE: FormState = {
  diaSemana: 0,
  horarioInicio: '08:00',
  horarioFin: '18:00',
  activo: true,
  espacioId: '',
};

export const HorariosEspacioPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [horarioToEdit, setHorarioToEdit] = useState<HorarioEspacio | null>(null);
  const [formState, setFormState] = useState<FormState>(INITIAL_FORM_STATE);
  const [selectedEspacio, setSelectedEspacio] = useState<Espacio | null>(null);

  // Queries
  const { data, loading, error, refetch } = useQuery<GetAllHorariosEspacioResponse>(GET_ALL_HORARIOS_ESPACIO);
  const { data: espaciosData } = useQuery<GetAllEspaciosResponse>(GET_ALL_ESPACIOS);

  // Mutaciones
  const [createHorario, { loading: creating }] = useMutation(CREATE_HORARIO_ESPACIO_MUTATION, { refetchQueries: [{ query: GET_ALL_HORARIOS_ESPACIO }] });
  const [updateHorario, { loading: updating }] = useMutation(UPDATE_HORARIO_ESPACIO_MUTATION, { refetchQueries: [{ query: GET_ALL_HORARIOS_ESPACIO }] });
  const [deleteHorario] = useMutation(DELETE_HORARIO_ESPACIO_MUTATION, { refetchQueries: [{ query: GET_ALL_HORARIOS_ESPACIO }] });

  useEffect(() => {
    if (horarioToEdit) {
      setFormState({
        diaSemana: horarioToEdit.diaSemana,
        espacioId: horarioToEdit.espacio.id, // <-- CORRECCIÓN: Añadir el ID del espacio al editar
        horarioInicio: horarioToEdit.horarioInicio.substring(0, 5), // Formato HH:mm
        horarioFin: horarioToEdit.horarioFin.substring(0, 5),       // Formato HH:mm
        activo: horarioToEdit.activo,
      });
      // Buscamos el espacio completo en la lista de espacios para tener toda su información.
      const espacioCompleto = espaciosData?.allEspacios.find(e => e.id === horarioToEdit.espacio.id) ?? null;
      setSelectedEspacio(espacioCompleto);
    } else {
      setFormState(INITIAL_FORM_STATE);
      setSelectedEspacio(null);
    }
  }, [horarioToEdit, espaciosData]);

  const handleOpenModal = (horario?: HorarioEspacio) => {
    setHorarioToEdit(horario ?? null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setHorarioToEdit(null);
    setFormState(INITIAL_FORM_STATE);
    setSelectedEspacio(null);
  };

  const columns: Column<HorarioEspacio>[] = [
    { header: 'Nro', cell: (_, index) => index + 1 },
    { header: 'Día', accessor: 'diaSemanaDisplay' },
    { header: 'Espacio', cell: (h) => h.espacio.nombre },
    { header: 'Horario Inicio', accessor: 'horarioInicio' },
    { header: 'Horario Fin', accessor: 'horarioFin' },
    { header: 'Estado', cell: (h) => (
        <span className={`status-badge ${h.activo ? 'status-badge-active' : 'status-badge-inactive'}`}>
          {h.activo ? 'Activo' : 'Inactivo'}
        </span>
      )},
    {
      header: 'Acciones',
      cell: (horario) => (
        <div className="action-buttons">
          <RequirePermission permission="editar_horario_espacio">
            <button className="btn-icon btn-edit" onClick={() => handleOpenModal(horario)} title="Editar Horario">
              <FaEdit />
            </button>
          </RequirePermission>
          <RequirePermission permission="eliminar_horario_espacio">
            <button className="btn-icon btn-delete" onClick={() => handleDelete(horario.id)} title="Eliminar Horario">
              <FaTrash />
            </button>
          </RequirePermission>
        </div>
      ),
    },
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const isCheckbox = type === 'checkbox';

    if (name === 'espacioId') {
      const espacio = espaciosData?.allEspacios.find(e => e.id === value) ?? null;
      setSelectedEspacio(espacio);
    }

    setFormState(prevState => ({ ...prevState, [name]: isCheckbox ? (e.target as HTMLInputElement).checked : value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEditing = horarioToEdit !== null;
    const espacioSeleccionado = espaciosData?.allEspacios.find(e => e.id === formState.espacioId);

    if (!espacioSeleccionado) {
      handleCloseModal();
      Swal.fire('Error', 'Debe seleccionar un espacio válido.', 'error');
      return;
    }

    // Aseguramos que las horas del espacio tengan el formato HH:mm para una comparación consistente.
    const espacioHorarioInicio = espacioSeleccionado.horarioInicio.substring(0, 5);
    const espacioHorarioFin = espacioSeleccionado.horarioFin.substring(0, 5);

    // 1. Validación: El horario debe estar dentro del horario de funcionamiento del espacio.
    if (formState.horarioInicio < espacioHorarioInicio || formState.horarioFin > espacioHorarioFin) {
      handleCloseModal();
      Swal.fire('Horario fuera de rango', `El horario debe estar entre ${espacioSeleccionado.horarioInicio} y ${espacioSeleccionado.horarioFin}.`, 'error');
      return;
    }

    // 2. Validación: El horario no debe chocar con otros horarios existentes para el mismo día y espacio.
    const diaSeleccionado = parseInt(String(formState.diaSemana), 10);
    const horariosDelDia = data?.allHorariosEspacio.filter(h =>
      h.espacio.id === formState.espacioId &&
      h.diaSemana === diaSeleccionado &&
      (isEditing ? h.id !== horarioToEdit!.id : true) // Excluir el propio horario si estamos editando
    );

    const hayChoque = horariosDelDia?.some(h =>
      (formState.horarioInicio < h.horarioFin && formState.horarioFin > h.horarioInicio)
    );

    if (hayChoque) {
      handleCloseModal();
      Swal.fire('Conflicto de Horario', 'El horario introducido se solapa con otro horario existente para este día y espacio.', 'error');
      return;
    }

    if (formState.horarioInicio >= formState.horarioFin) {
      handleCloseModal();
      Swal.fire('Horario inválido', 'La hora de inicio debe ser anterior a la hora de fin.', 'error');
      return;
    }

    try {
      const variables: any = {
        ...formState,
        diaSemana: parseInt(String(formState.diaSemana), 10),
        // espacioId ya está en formState
      };

      if (isEditing) {
        await updateHorario({ variables: { id: horarioToEdit!.id, ...variables } });
      } else {
        await createHorario({ variables });
      }

      handleCloseModal();
      Swal.fire('¡Éxito!', `El horario se ha ${isEditing ? 'actualizado' : 'creado'} correctamente.`, 'success');
    } catch (err: any) {
      handleCloseModal();
      Swal.fire('Error', err.message || 'Hubo un problema al guardar el horario.', 'error');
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
        await deleteHorario({ variables: { id } });
        await refetch();
        Swal.fire('¡Eliminado!', 'El horario ha sido eliminado.', 'success');
      } catch (err: any) {
        Swal.fire('Error', err.message || 'No se pudo eliminar el horario.', 'error');
      }
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main-content">
        <TopBar />
        <div className="dashboard-page-content">
          <div className="horarios-view">
            <div className="horarios-header">
              <div>
                <h1 className="horarios-title">Gestión de Horarios de Espacios</h1>
                <p className="horarios-subtitle">Define los días y horas en que los espacios están disponibles para reservas.</p>
              </div>
              <div>
                <RequirePermission permission="crear_horario_espacio">
                  <button onClick={() => handleOpenModal()} className="btn btn-primary">
                    Añadir Horario
                  </button>
                </RequirePermission>
              </div>
            </div>

            {loading && <p className="loading-message">Cargando horarios...</p>}
            {error && <p className="error-message">Error al cargar los datos: {error.message}</p>}
            {!loading && !error && (
              <Tabla columns={columns} data={data?.allHorariosEspacio ?? []} />
            )}

            {isModalOpen && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <form onSubmit={handleSubmit}>
                    <div className="modal-header">
                      <h2>{horarioToEdit ? 'Editar Horario' : 'Añadir Nuevo Horario'}</h2>
                      <button type="button" onClick={handleCloseModal} className="modal-close-button">&times;</button>
                    </div>
                    <div className="modal-body">
                      <div className="form-grid">
                        <div className="form-group full-width">
                          <label htmlFor="espacioId">Espacio</label>
                          <select id="espacioId" name="espacioId" value={formState.espacioId} onChange={handleInputChange} required disabled={!!horarioToEdit}>
                            <option value="" disabled>Selecciona un espacio</option>
                            {espaciosData?.allEspacios.map((espacio) => (
                              <option key={espacio.id} value={espacio.id}>{espacio.nombre} ({espacio.edificio.nombre})</option>
                            ))}
                          </select>
                        </div>
                        {selectedEspacio && (
                          <div className="form-group full-width info-box">
                            Horario de funcionamiento del espacio: <strong>{selectedEspacio.horarioInicio} - {selectedEspacio.horarioFin}</strong>
                          </div>
                        )}
                        <div className="form-group">
                          <label htmlFor="diaSemana">Día de la Semana</label>
                          <select id="diaSemana" name="diaSemana" value={formState.diaSemana} onChange={handleInputChange} required>
                            {DIA_SEMANA_OPTIONS.map(option => (
                              <option key={option.value} value={option.value}>{option.label}</option>
                            ))}
                          </select>
                        </div>
                        <div className="form-group">
                          <label htmlFor="horarioInicio">Hora de Inicio</label>
                          <input type="time" id="horarioInicio" name="horarioInicio" value={formState.horarioInicio} onChange={handleInputChange} required />
                        </div>
                        <div className="form-group">
                          <label htmlFor="horarioFin">Hora de Fin</label>
                          <input type="time" id="horarioFin" name="horarioFin" value={formState.horarioFin} onChange={handleInputChange} required />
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