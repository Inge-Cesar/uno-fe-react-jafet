import React, { useState, useMemo } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { Tabla, type Column } from '../../shared/components/Tabla';
import { GET_ALL_ENCARGADOS_ESPACIO } from '../../graphql/queries/encargado_espacio.query';
import { GET_ALL_ESPACIOS } from '../../graphql/queries/espacio.query';
import { GET_ALL_USERS } from '../../graphql/queries/usuario.query';
import { ASSIGN_ENCARGADO_TO_ESPACIO_MUTATION, REVOKE_ENCARGADO_FROM_ESPACIO_MUTATION } from '../../graphql/mutations/encargado_espacio.mutation';
import type { EncargadoEspacio, GetAllEncargadosEspacioResponse } from '../../models/encargado_espacio.types';
import type { GetAllEspaciosResponse } from '../../models/espacio.types';
import type { GetAllUsersResponse } from '../../models/usuario.type';
import './encargado_espacio.css';
import { Sidebar } from '../../shared/components/Sidebar';
import { TopBar } from '../../shared/components/Topbar';
import { RequirePermission } from '../../shared/components/RequirePermission';
import { FaTrash } from 'react-icons/fa';
import Swal from 'sweetalert2';
import { getCarreraLabel } from '../../shared/constants/carreras';
import { ROLE_IDS } from '../../shared/constants/roles';

interface FormState {
  usuarioId: string;
  espacioId: string;
}

const INITIAL_FORM_STATE: FormState = {
  usuarioId: '',
  espacioId: '',
};

export const EncargadoEspacioPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formState, setFormState] = useState<FormState>(INITIAL_FORM_STATE);

  // Queries
  const { data, loading, error } = useQuery<GetAllEncargadosEspacioResponse>(GET_ALL_ENCARGADOS_ESPACIO);
  const { data: espaciosData } = useQuery<GetAllEspaciosResponse>(GET_ALL_ESPACIOS);
  const { data: usersData } = useQuery<GetAllUsersResponse>(GET_ALL_USERS);

  // Mutaciones
  const [assignEncargado, { loading: assigning }] = useMutation(ASSIGN_ENCARGADO_TO_ESPACIO_MUTATION, {
    refetchQueries: [{ query: GET_ALL_ENCARGADOS_ESPACIO }],
  });
  const [revokeEncargado] = useMutation(REVOKE_ENCARGADO_FROM_ESPACIO_MUTATION, {
    refetchQueries: [{ query: GET_ALL_ENCARGADOS_ESPACIO }],
  });

  const encargados = useMemo(() => {
    return usersData?.allUsers.filter(user => user.rol.id === ROLE_IDS.ENCARGADO) ?? [];
  }, [usersData]);

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setFormState(INITIAL_FORM_STATE);
  };

  const columns: Column<EncargadoEspacio>[] = [
    { header: 'Nro', cell: (_, index) => index + 1 },
    { header: 'Encargado', cell: (item) => `${item.usuario.nombre} ${item.usuario.apellido}` },
    { header: 'Carrera', cell: (item) => getCarreraLabel(item.usuario.carrera) },
    { header: 'Espacio Asignado', cell: (item) => item.espacio.nombre },
    { header: 'Edificio', cell: (item) => item.espacio.edificio.nombre },
    {
      header: 'Acciones',
      cell: (item) => (
        <div className="action-buttons">
          <RequirePermission permission="revocar_encargado_espacio">
            <button className="btn-icon btn-delete" onClick={() => handleDelete(item.id)} title="Revocar Asignación">
              <FaTrash />
            </button>
          </RequirePermission>
        </div>
      ),
    },
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormState(prevState => ({ ...prevState, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data: result } = await assignEncargado({ variables: formState }) as any;

      if (result?.assignEncargadoToEspacio.success) {
        handleCloseModal();
        Swal.fire('¡Éxito!', result.assignEncargadoToEspacio.message || 'Encargado asignado correctamente.', 'success');
      } else {
        handleCloseModal();
        Swal.fire('Error', result?.assignEncargadoToEspacio.message || 'No se pudo completar la asignación.', 'error');
      }
    } catch (err: any) {
      handleCloseModal();
      Swal.fire('Error', err.message || 'Hubo un problema al asignar el encargado.', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: "Esta acción revocará la asignación del encargado a este espacio.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, ¡revocar!',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        await revokeEncargado({ variables: { id } });
        Swal.fire('¡Revocado!', 'La asignación ha sido revocada.', 'success');
      } catch (err: any) {
        Swal.fire('Error', err.message || 'No se pudo revocar la asignación.', 'error');
      }
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main-content">
        <TopBar />
        <div className="dashboard-page-content">
          <div className="encargados-view">
            <div className="encargados-header">
              <div>
                <h1 className="encargados-title">Gestión de Encargados de Espacio</h1>
                <p className="encargados-subtitle">Asigna usuarios con rol de "Encargado" a los espacios que gestionarán.</p>
              </div>
              <div>
                <RequirePermission permission="asignar_encargado_espacio">
                  <button onClick={handleOpenModal} className="btn btn-primary">
                    Asignar Encargado
                  </button>
                </RequirePermission>
              </div>
            </div>

            {loading && <p className="loading-message">Cargando asignaciones...</p>}
            {error && <p className="error-message">Error al cargar los datos: {error.message}</p>}
            {!loading && !error && (
              <Tabla columns={columns} data={data?.allEncargadosEspacio ?? []} />
            )}

            {isModalOpen && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <form onSubmit={handleSubmit}>
                    <div className="modal-header">
                      <h2>Asignar Encargado a Espacio</h2>
                      <button type="button" onClick={handleCloseModal} className="modal-close-button">&times;</button>
                    </div>
                    <div className="modal-body">
                      <div className="form-grid">
                        <div className="form-group full-width">
                          <label htmlFor="usuarioId">Encargado</label>
                          <select id="usuarioId" name="usuarioId" value={formState.usuarioId} onChange={handleInputChange} required>
                            <option value="" disabled>Selecciona un encargado</option>
                            {encargados.map((user) => (
                              <option key={user.id} value={user.id}>{user.nombre} {user.apellido}</option>
                            ))}
                          </select>
                        </div>
                        <div className="form-group full-width">
                          <label htmlFor="espacioId">Espacio</label>
                          <select id="espacioId" name="espacioId" value={formState.espacioId} onChange={handleInputChange} required>
                            <option value="" disabled>Selecciona un espacio</option>
                            {espaciosData?.allEspacios.map((espacio) => (
                              <option key={espacio.id} value={espacio.id}>{espacio.nombre} ({espacio.edificio.nombre})</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                    <div className="modal-footer">
                      <button type="button" onClick={handleCloseModal} className="btn btn-secondary" disabled={assigning}>Cancelar</button>
                      <button type="submit" className="btn btn-primary" disabled={assigning}>
                        {assigning ? 'Asignando...' : 'Asignar'}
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