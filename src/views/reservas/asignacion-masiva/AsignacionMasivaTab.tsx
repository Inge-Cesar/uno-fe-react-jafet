import React, { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { GET_ALL_USERS } from '../../../graphql/queries/usuario.query';
import { GET_ALL_ESPACIOS } from '../../../graphql/queries/espacio.query';
import { useAsignacionMasiva } from '../../../hooks/useAsignacionMasiva';
import {
    generarTodasLasReservas,
    calcularReservasPorCarga,
    getDiaSemanaDisplay,
} from './utils/generadorReservas';
import type { CargaHoraria, ConfiguracionSemestre } from '../../../types/asignacionMasiva.types';
import type { GetAllUsersResponse } from '../../../models/usuario.type';
import type { GetAllEspaciosResponse } from '../../../models/espacio.types';
import Swal from 'sweetalert2';
import './asignacion-masiva.css';

export const AsignacionMasivaTab: React.FC = () => {
    const [config, setConfig] = useState<ConfiguracionSemestre>({
        fechaInicio: '',
        fechaFin: '',
    });
    const [cargas, setCargas] = useState<CargaHoraria[]>([]);
    const [formCarga, setFormCarga] = useState({
        docenteId: '',
        espacioId: '',
        diaSemana: 0,
        horaInicio: '',
        horaFin: '',
        materia: '',
        cantidadPersonas: 30,
    });

    const { data: usuariosData, error: usersError } = useQuery<GetAllUsersResponse>(GET_ALL_USERS);
    const { data: espaciosData } = useQuery<GetAllEspaciosResponse>(GET_ALL_ESPACIOS);
    const { ejecutarAsignacion, loading } = useAsignacionMasiva();

    const docentes = usuariosData?.allUsers?.filter(
        (u) => u.rol?.nombre?.toLowerCase() === 'docente'
    ) || [];

    // Debugging permission issues
    if (usersError) {
        console.error("Error fetching users:", usersError);
    }
    const espacios = espaciosData?.allEspacios?.filter((e) => e.activo) || [];

    const handleAgregarCarga = () => {
        if (!formCarga.docenteId || !formCarga.espacioId || !formCarga.horaInicio || !formCarga.horaFin || !formCarga.materia) {
            Swal.fire('Campos incompletos', 'Por favor completa todos los campos de la carga horaria.', 'warning');
            return;
        }

        const docente = docentes.find((d: any) => d.id === formCarga.docenteId);
        const espacio = espacios.find((e: any) => e.id === formCarga.espacioId);

        const nuevaCarga: CargaHoraria = {
            id: Date.now().toString(),
            docenteId: formCarga.docenteId,
            docenteNombre: `${docente?.nombre} ${docente?.apellido}`,
            espacioId: formCarga.espacioId,
            espacioNombre: espacio?.nombre || '',
            diaSemana: formCarga.diaSemana,
            diaSemanaDisplay: getDiaSemanaDisplay(formCarga.diaSemana),
            horaInicio: formCarga.horaInicio,
            horaFin: formCarga.horaFin,
            materia: formCarga.materia,
            cantidadPersonas: formCarga.cantidadPersonas,
        };

        setCargas([...cargas, nuevaCarga]);
        setFormCarga({
            docenteId: '',
            espacioId: '',
            diaSemana: 0,
            horaInicio: '',
            horaFin: '',
            materia: '',
            cantidadPersonas: 30,
        });
    };

    const handleEliminarCarga = (id: string) => {
        setCargas(cargas.filter((c) => c.id !== id));
    };

    const handleEjecutarAsignacion = async () => {
        if (!config.fechaInicio || !config.fechaFin) {
            Swal.fire('Configuración incompleta', 'Por favor configura las fechas del semestre.', 'warning');
            return;
        }

        if (cargas.length === 0) {
            Swal.fire('Sin cargas', 'Debes agregar al menos una carga horaria.', 'warning');
            return;
        }

        const todasReservas = generarTodasLasReservas(cargas, config);

        const result = await Swal.fire({
            title: 'Confirmar Asignación Masiva',
            html: `
        <p>Se crearán <strong>${todasReservas.length} reservas</strong> en total.</p>
        <p>¿Deseas continuar?</p>
      `,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí, crear reservas',
            cancelButtonText: 'Cancelar',
        });

        if (!result.isConfirmed) return;

        try {
            const resultado = await ejecutarAsignacion(todasReservas, true);

            if (resultado.success) {
                if (resultado.totalErrores > 0) {
                    // Éxito parcial
                    await Swal.fire({
                        title: '⚠️ Asignación Parcial',
                        html: `
              <p><strong>Reservas creadas:</strong> ${resultado.totalCreadas}</p>
              <p><strong>Errores:</strong> ${resultado.totalErrores}</p>
              <hr>
              <div style="max-height: 200px; overflow-y: auto; text-align: left;">
                <h4>Errores encontrados:</h4>
                <ul>
                  ${resultado.errores.slice(0, 10).map(err => `<li>${err}</li>`).join('')}
                  ${resultado.errores.length > 10 ? `<li>... y ${resultado.errores.length - 10} más</li>` : ''}
                </ul>
              </div>
            `,
                        icon: 'warning',
                    });
                } else {
                    // Éxito total
                    await Swal.fire('✓ Éxito', resultado.message, 'success');
                }

                // Limpiar formulario
                setCargas([]);
                setConfig({ fechaInicio: '', fechaFin: '' });
            } else {
                // Fallo total
                await Swal.fire({
                    title: '✗ Error',
                    text: resultado.message,
                    icon: 'error',
                });
            }
        } catch (error: any) {
            Swal.fire('Error', error.message || 'Hubo un problema al ejecutar la asignación masiva.', 'error');
        }
    };

    const totalReservasAGenerar = cargas.reduce((total, carga) => {
        if (!config.fechaInicio || !config.fechaFin) return total;
        return total + calcularReservasPorCarga(carga, config);
    }, 0);

    return (
        <div className="asignacion-masiva-container">
            <div className="asignacion-header">
                <h2>Asignación Masiva de Carga Horaria</h2>
                <p>Crea múltiples reservas del semestre en una sola operación</p>
            </div>

            {/* Configuración del Semestre */}
            <div className="config-semestre-card">
                <h3>1. Configuración del Semestre</h3>
                <div className="form-row">
                    <div className="form-group">
                        <label>Fecha Inicio</label>
                        <input
                            type="date"
                            value={config.fechaInicio}
                            min={new Date().toISOString().split('T')[0]}
                            onChange={(e) => {
                                const selected = e.target.value;
                                const today = new Date().toISOString().split('T')[0];
                                if (selected && selected < today) {
                                    Swal.fire('Fecha inválida', 'No puedes seleccionar una fecha pasada.', 'error');
                                    return;
                                }
                                setConfig({ ...config, fechaInicio: selected });
                            }}
                        />
                    </div>
                    <div className="form-group">
                        <label>Fecha Fin</label>
                        <input
                            type="date"
                            value={config.fechaFin}
                            min={config.fechaInicio || new Date().toISOString().split('T')[0]}
                            onChange={(e) => {
                                const selected = e.target.value;
                                const today = new Date().toISOString().split('T')[0];
                                if (selected && selected < today) {
                                    Swal.fire('Fecha inválida', 'No puedes seleccionar una fecha pasada.', 'error');
                                    return;
                                }
                                if (config.fechaInicio && selected < config.fechaInicio) {
                                    Swal.fire('Fecha inválida', 'La fecha fin no puede ser anterior a la fecha de inicio.', 'error');
                                    return;
                                }
                                setConfig({ ...config, fechaFin: selected });
                            }}
                        />
                    </div>
                </div>
            </div>

            {/* Formulario de Carga Horaria */}
            <div className="form-carga-card">
                <h3>2. Agregar Carga Horaria</h3>
                <div className="form-grid">
                    <div className="form-group">
                        <label>Docente</label>
                        <select
                            value={formCarga.docenteId}
                            onChange={(e) => setFormCarga({ ...formCarga, docenteId: e.target.value })}
                        >
                            <option value="">Seleccionar docente</option>
                            {usersError ? (
                                <option disabled>Error cargando docentes (Sin permisos)</option>
                            ) : docentes.length > 0 ? (
                                docentes.map((d: any) => (
                                    <option key={d.id} value={d.id}>
                                        {d.nombre} {d.apellido}
                                    </option>
                                ))
                            ) : (
                                <option disabled>No hay docentes disponibles</option>
                            )}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Espacio</label>
                        <select
                            value={formCarga.espacioId}
                            onChange={(e) => setFormCarga({ ...formCarga, espacioId: e.target.value })}
                        >
                            <option value="">Seleccionar espacio</option>
                            {espacios.map((e: any) => (
                                <option key={e.id} value={e.id}>
                                    {e.nombre} ({e.edificio.nombre})
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Día de la Semana</label>
                        <select
                            value={formCarga.diaSemana}
                            onChange={(e) => setFormCarga({ ...formCarga, diaSemana: Number(e.target.value) })}
                        >
                            <option value={0}>Lunes</option>
                            <option value={1}>Martes</option>
                            <option value={2}>Miércoles</option>
                            <option value={3}>Jueves</option>
                            <option value={4}>Viernes</option>
                            <option value={5}>Sábado</option>
                            <option value={6}>Domingo</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Hora Inicio</label>
                        <input
                            type="time"
                            value={formCarga.horaInicio}
                            onChange={(e) => setFormCarga({ ...formCarga, horaInicio: e.target.value })}
                        />
                    </div>
                    <div className="form-group">
                        <label>Hora Fin</label>
                        <input
                            type="time"
                            value={formCarga.horaFin}
                            onChange={(e) => setFormCarga({ ...formCarga, horaFin: e.target.value })}
                        />
                    </div>
                    <div className="form-group">
                        <label>Materia/Motivo</label>
                        <input
                            type="text"
                            value={formCarga.materia}
                            onChange={(e) => setFormCarga({ ...formCarga, materia: e.target.value })}
                            placeholder="Ej: Programación I"
                        />
                    </div>
                    <div className="form-group">
                        <label>Cantidad de Personas</label>
                        <input
                            type="number"
                            value={formCarga.cantidadPersonas}
                            onChange={(e) => setFormCarga({ ...formCarga, cantidadPersonas: Number(e.target.value) })}
                            min="1"
                        />
                    </div>
                    <div className="form-group">
                        <button type="button" onClick={handleAgregarCarga} className="btn-agregar">
                            + Agregar Carga
                        </button>
                    </div>
                </div>
            </div>

            {/* Tabla de Cargas Agregadas */}
            {cargas.length > 0 && (
                <div className="cargas-agregadas-card">
                    <h3>3. Cargas Agregadas ({cargas.length})</h3>
                    <div className="table-responsive">
                        <table className="tabla-cargas">
                            <thead>
                                <tr>
                                    <th>Docente</th>
                                    <th>Espacio</th>
                                    <th>Día</th>
                                    <th>Horario</th>
                                    <th>Materia</th>
                                    <th>Estudiantes</th>
                                    <th>Reservas</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {cargas.map((carga) => (
                                    <tr key={carga.id}>
                                        <td>{carga.docenteNombre}</td>
                                        <td>{carga.espacioNombre}</td>
                                        <td>{carga.diaSemanaDisplay}</td>
                                        <td>{carga.horaInicio} - {carga.horaFin}</td>
                                        <td>{carga.materia}</td>
                                        <td>{carga.cantidadPersonas}</td>
                                        <td>
                                            {config.fechaInicio && config.fechaFin
                                                ? calcularReservasPorCarga(carga, config)
                                                : '-'}
                                        </td>
                                        <td>
                                            <button
                                                onClick={() => handleEliminarCarga(carga.id)}
                                                className="btn-eliminar"
                                            >
                                                Eliminar
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot>
                                <tr>
                                    <td colSpan={6}><strong>Total de reservas a generar:</strong></td>
                                    <td colSpan={2}><strong>{totalReservasAGenerar}</strong></td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            )}

            {/* Botón de Ejecución */}
            {cargas.length > 0 && (
                <div className="acciones-footer">
                    <button
                        onClick={handleEjecutarAsignacion}
                        disabled={loading || !config.fechaInicio || !config.fechaFin}
                        className="btn-ejecutar"
                    >
                        {loading ? 'Procesando...' : `Crear ${totalReservasAGenerar} Reservas`}
                    </button>
                </div>
            )}
        </div>
    );
};
