import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@apollo/client/react';
import { GET_ALL_ROLES } from '../../graphql/queries/rol.query';
import { GET_ALL_PERMISOS } from '../../graphql/queries/permiso.query';
import { GET_PERMISOS_BY_ROL } from '../../graphql/queries/rol_permiso.query';
import { ASSIGN_PERMISO_TO_ROL_MUTATION, REVOKE_PERMISO_FROM_ROL_MUTATION } from '../../graphql/mutations/rol_permiso.mutation';
import type { GetAllRolesResponse } from '../../models/rol.type';
import type { Permiso, GetAllPermisosResponse } from '../../models/permiso.type';
import type { GetPermisosByRolResponse } from '../../models/rol_permiso.type';
import { Sidebar } from '../../shared/components/Sidebar';
import { TopBar } from '../../shared/components/Topbar';
import Swal from 'sweetalert2';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import './asignar-permisos.css';

export const AsignarPermisosPage: React.FC = () => {
  const { rolId } = useParams<{ rolId: string }>();
  const navigate = useNavigate();

  // State para las listas de permisos
  const [permisosDisponibles, setPermisosDisponibles] = useState<Permiso[]>([]);
  const [permisosAsignados, setPermisosAsignados] = useState<Permiso[]>([]);

  // Queries
  const { data: rolData } = useQuery<GetAllRolesResponse>(GET_ALL_ROLES);
  const { data: allPermisosData, loading: loadingAllPermisos } = useQuery<GetAllPermisosResponse>(GET_ALL_PERMISOS);
  const { data: asignadosData, loading: loadingAsignados, refetch: refetchAsignados } = useQuery<GetPermisosByRolResponse>(GET_PERMISOS_BY_ROL, {
    variables: { rolId },
    fetchPolicy: 'network-only', // Asegura que siempre se obtengan los datos más recientes
  });

  // Mutaciones
  const [assignPermiso] = useMutation(ASSIGN_PERMISO_TO_ROL_MUTATION);
  const [revokePermiso] = useMutation(REVOKE_PERMISO_FROM_ROL_MUTATION);

  const rolActual = rolData?.allRoles.find(r => r.id === rolId);

  // Efecto para calcular las listas de permisos disponibles y asignados
  useEffect(() => {
    if (allPermisosData && asignadosData) {
      const idsAsignados = new Set(asignadosData.permisosByRol.map(p => p.id));
      setPermisosAsignados(asignadosData.permisosByRol);
      setPermisosDisponibles(allPermisosData.allPermisos.filter(p => !idsAsignados.has(p.id)));
    }
  }, [allPermisosData, asignadosData]);

  const handleAssign = async (permisoId: string) => {
    try {
      await assignPermiso({ variables: { rolId, permisoId } });
      await refetchAsignados(); // Vuelve a cargar los permisos asignados
    } catch (error: any) {
      Swal.fire('Error', error.message || 'No se pudo asignar el permiso.', 'error');
    }
  };

  const handleRevoke = async (permisoId: string) => {
    try {
      await revokePermiso({ variables: { rolId, permisoId } });
      await refetchAsignados(); // Vuelve a cargar los permisos asignados
    } catch (error: any) {
      Swal.fire('Error', error.message || 'No se pudo revocar el permiso.', 'error');
    }
  };

  const isLoading = loadingAllPermisos || loadingAsignados;

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main-content">
        <TopBar />
        <div className="dashboard-page-content">
          <div className="asignar-permisos-view">
            <div className="asignar-permisos-header">
              <div>
                <h1 className="asignar-permisos-title">
                  Asignar Permisos al Rol: <span className="rol-name-highlight">{rolActual?.nombre ?? 'Cargando...'}</span>
                </h1>
                <p className="asignar-permisos-subtitle">
                  Mueve permisos entre las listas para asignarlos o revocarlos.
                </p>
              </div>
              <button onClick={() => navigate('/roles')} className="btn btn-secondary">
                Volver a Roles
              </button>
            </div>

            {isLoading ? (
              <p className="loading-message">Cargando permisos...</p>
            ) : (
              <div className="permisos-container">
                {/* Lista de Permisos Disponibles */}
                <div className="permisos-list-card">
                  <h3>Permisos Disponibles</h3>
                  <ul className="permisos-list">
                    {permisosDisponibles.map(permiso => (
                      <li key={permiso.id} className="permiso-item">
                        <span>{permiso.nombre}</span>
                        <button
                          className="btn-assign"
                          onClick={() => handleAssign(permiso.id)}
                          title="Asignar"
                        >
                          <FaArrowRight />
                        </button>
                      </li>
                    ))}
                    {permisosDisponibles.length === 0 && <p className='text-center'>No hay más permisos para asignar.</p>}
                  </ul>
                </div>

                {/* Lista de Permisos Asignados */}
                <div className="permisos-list-card">
                  <h3>Permisos Asignados</h3>
                  <ul className="permisos-list">
                    {permisosAsignados.map(permiso => (
                      <li key={permiso.id} className="permiso-item">
                        <span>{permiso.nombre}</span>
                        <button
                          className="btn-revoke"
                          onClick={() => handleRevoke(permiso.id)}
                          title="Revocar"
                        >
                          <FaArrowLeft />
                        </button>
                      </li>
                    ))}
                    {permisosAsignados.length === 0 && <p className='text-center'>Este rol no tiene permisos asignados.</p>}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};