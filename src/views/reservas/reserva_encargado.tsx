import React, { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { Tabla, type Column } from '../../shared/components/Tabla';
import { GET_ALL_RESERVAS, GET_MY_MANAGED_SPACE_RESERVATIONS } from '../../graphql/queries/reserva.query';
import { GET_ALL_ESPACIOS } from '../../graphql/queries/espacio.query';
import { GET_ALL_ESTADOS_RESERVA } from '../../graphql/queries/estado_reserva.query';
import { GET_ALL_HORARIOS_ESPACIO } from '../../graphql/queries/horario_espacio.query';
import { GET_ESPACIOS_BY_ENCARGADO } from '../../graphql/queries/encargado_espacio.query';
import type { GetEspaciosByEncargadoResponse } from '../../models/encargado_espacio.types';
import { CREATE_RESERVA_MUTATION, APPROVE_RESERVA_MUTATION, REJECT_RESERVA_MUTATION, CANCEL_RESERVA_MUTATION, MARK_RESERVA_INASISTENCIA_MUTATION, EXPIRE_RESERVAS_MUTATION } from '../../graphql/mutations/reserva.mutation';
import { GET_ALL_BLOQUEOS_ESPACIO } from '../../graphql/queries/bloqueo_espacio.query';
import type { Reserva, GetAllReservasResponse, GetMyManagedSpaceReservationsResponse } from '../../models/reserva.types';
import type { GetAllEspaciosResponse } from '../../models/espacio.types';
import type { GetAllEstadosReservaResponse } from '../../models/estado_reserva.type';
import type { GetAllHorariosEspacioResponse, HorarioEspacio } from '../../models/horario_espacio.types';
import type { GetAllBloqueosEspacioResponse } from '../../models/bloqueo_espacio.types';
import './reserva.css';
import { Sidebar } from '../../shared/components/Sidebar';
import { TopBar } from '../../shared/components/Topbar';
import { RequirePermission } from '../../shared/components/RequirePermission';
import { FaEye, FaCheck, FaTimes, FaBan, FaUserSlash } from 'react-icons/fa';
import Swal from 'sweetalert2';
import { format, parse, startOfWeek, getDay, addMonths, addWeeks, addDays, isSameDay, max as dateMax, min as dateMin, differenceInHours, differenceInMinutes } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar, Views, dateFnsLocalizer } from 'react-big-calendar';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { usePermissions } from '../../hooks/usePermissions';
import { useAuth } from '../../app/providers/AuthProvider';
import { getCarreraLabel } from '../../shared/constants/carreras';
import { AsignacionMasivaTab } from './asignacion-masiva/AsignacionMasivaTab';

interface FormState {
    espacioId: string;
    horaInicio: string; // formato HH:mm
    horaFin: string;    // formato HH:mm
    motivo: string;
    cantidadPersonas: string;
}

const INITIAL_FORM_STATE: FormState = {
    espacioId: '',
    horaInicio: '',
    horaFin: '',
    motivo: '',
    cantidadPersonas: '',
};

const locales = { es };

const localizer = dateFnsLocalizer({
    format,
    parse,
    startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }),
    getDay,
    locales,
});

const calendarMessages = {
    date: 'Fecha',
    time: 'Hora',
    event: 'Evento',
    allDay: 'Todo el día',
    week: 'Semana',
    work_week: 'Semana laboral',
    day: 'Día',
    month: 'Mes',
    previous: 'Anterior',
    next: 'Siguiente',
    yesterday: 'Ayer',
    tomorrow: 'Mañana',
    today: 'Hoy',
    agenda: 'Agenda',
    noEventsInRange: 'No hay reservas en este rango',
    showMore: (total: number) => `+${total} más`,
};

type ReservaEvent = {
    title?: string;
    start: Date;
    end: Date;
    resource: Reserva;
};

type ToolbarProps = {
    label: string;
    date: Date;
    localizer: any;
    onNavigate: (action: 'PREV' | 'NEXT' | 'TODAY') => void;
    currentView: string;
};

const CalendarComponent = Calendar as unknown as React.ComponentType<any>;

export const ReservaEncargado: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'lista' | 'asignacion-masiva'>('lista');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [selectedReserva, setSelectedReserva] = useState<Reserva | null>(null);
    const [formState, setFormState] = useState<FormState>(INITIAL_FORM_STATE);
    const [filters, setFilters] = useState({ espacioId: '', estadoId: '' });
    const [currentDate, setCurrentDate] = useState<Date>(new Date());
    const [currentView, setCurrentView] = useState<string>(Views.MONTH);
    const { hasPermission } = usePermissions();
    const { user } = useAuth();

    // Queries
    const { data, loading, error, refetch } = useQuery<GetAllReservasResponse>(GET_ALL_RESERVAS, {
        variables: {
            espacioId: filters.espacioId || null,
            estadoId: filters.estadoId || null,
        },
        fetchPolicy: 'network-only',
    });
    const { data: espaciosData } = useQuery<GetAllEspaciosResponse>(GET_ALL_ESPACIOS);
    const { data: estadosData } = useQuery<GetAllEstadosReservaResponse>(GET_ALL_ESTADOS_RESERVA);
    const { data: horariosData, loading: loadingHorarios, error: errorHorarios } = useQuery<GetAllHorariosEspacioResponse>(GET_ALL_HORARIOS_ESPACIO, {
        variables: { espacioId: formState.espacioId || filters.espacioId || null },
        fetchPolicy: 'network-only',
    });
    const { data: bloqueosData, error: errorBloqueos } = useQuery<GetAllBloqueosEspacioResponse>(GET_ALL_BLOQUEOS_ESPACIO, {
        fetchPolicy: 'network-only',
    });

    if (errorBloqueos) {
        console.error("❌ Error cargando bloqueos (Posible error de permisos):", errorBloqueos);
    }

    const { data: managedData, refetch: refetchManaged } = useQuery<GetMyManagedSpaceReservationsResponse>(GET_MY_MANAGED_SPACE_RESERVATIONS, {
        fetchPolicy: 'network-only',
    });

    const { data: encargadosData } = useQuery<GetEspaciosByEncargadoResponse>(GET_ESPACIOS_BY_ENCARGADO, {
        variables: { usuarioId: user?.id },
        skip: !user?.id,
        fetchPolicy: 'network-only',
    });

    const allReservas = data?.allReservas ?? [];

    const reservasForTable = React.useMemo(() => {
        const managedReservas = managedData?.myManagedSpaceReservations ?? [];
        const myPersonalReservas = allReservas.filter(r => String(r.usuario.id) === String(user?.id));

        const combined = [...managedReservas];
        const ids = new Set(combined.map(r => r.id));

        myPersonalReservas.forEach(r => {
            if (!ids.has(r.id)) {
                combined.push(r);
            }
        });

        let result = combined;
        if (filters.espacioId) {
            result = result.filter(r => String(r.espacio.id) === filters.espacioId);
        }
        if (filters.estadoId) {
            result = result.filter(r => String(r.estadoReserva.id) === filters.estadoId);
        }

        return result;
    }, [managedData, allReservas, user, filters]);

    const availableSpaces = React.useMemo(() => {
        if (!espaciosData?.allEspacios) return [];
        const activeBlocks = bloqueosData?.allBloqueosEspacio?.filter(b => b.activo) ?? [];

        return espaciosData.allEspacios.filter(espacio => {
            if (!espacio.activo) return false;

            const isBlocked = activeBlocks.some(block => {
                if (block.espacio.id !== espacio.id) return false;

                const bStart = new Date(block.fechaInicio); bStart.setHours(0, 0, 0, 0);
                const bEnd = new Date(block.fechaFin); bEnd.setHours(23, 59, 59, 999);
                const curr = new Date(currentDate); curr.setHours(12, 0, 0, 0);

                return curr >= bStart && curr <= bEnd;
            });

            return !isBlocked;
        });
    }, [espaciosData, bloqueosData, currentDate]);

    const [createReserva, { loading: creating }] = useMutation(CREATE_RESERVA_MUTATION, {
        onCompleted: () => { refetch(); refetchManaged(); }
    });
    const [approveReserva] = useMutation(APPROVE_RESERVA_MUTATION, { onCompleted: () => { refetch(); refetchManaged(); } });
    const [rejectReserva] = useMutation(REJECT_RESERVA_MUTATION, { onCompleted: () => { refetch(); refetchManaged(); } });
    const [cancelReserva] = useMutation(CANCEL_RESERVA_MUTATION, { onCompleted: () => { refetch(); refetchManaged(); } });
    const [markInasistencia] = useMutation(MARK_RESERVA_INASISTENCIA_MUTATION, { onCompleted: () => { refetch(); refetchManaged(); } });
    const [expireReservas] = useMutation(EXPIRE_RESERVAS_MUTATION);

    React.useEffect(() => {
        expireReservas()
            .then((response: any) => {
                if (response.data?.expireReservas?.count > 0) {
                    console.log(`Mantenimiento: Se vencieron ${response.data.expireReservas.count} reservas pendientes.`);
                    refetch();
                    refetchManaged();
                }
            })
            .catch((error) => console.error("Error silencioso en limpieza de reservas:", error));
    }, []);

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setFormState(INITIAL_FORM_STATE);
    };

    const handleOpenDetailModal = (reserva: Reserva) => {
        setSelectedReserva(reserva);
        setIsDetailModalOpen(true);
    };
    const handleCloseDetailModal = () => setIsDetailModalOpen(false);

    const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleApprove = async (id: string) => {
        const result = await Swal.fire({
            title: '¿Aprobar esta reserva?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí, aprobar',
            cancelButtonText: 'No',
        });
        if (result.isConfirmed) {
            try {
                await approveReserva({ variables: { id } });
                Swal.fire('Aprobada', 'La reserva ha sido aprobada.', 'success');
            } catch (err: any) {
                Swal.fire('Error', err.message, 'error');
            }
        }
    };

    const handleReject = async (id: string) => {
        const { value: motivoRechazo } = await Swal.fire({
            title: 'Rechazar Reserva',
            input: 'textarea',
            inputLabel: 'Motivo del rechazo',
            inputPlaceholder: 'Escribe el motivo aquí...',
            inputAttributes: { 'aria-label': 'Escribe el motivo aquí' },
            showCancelButton: true,
            confirmButtonText: 'Rechazar',
            cancelButtonText: 'Cancelar',
            inputValidator: (value) => {
                if (!value) {
                    return '¡Necesitas escribir un motivo para el rechazo!';
                }
                return null;
            }
        });

        if (motivoRechazo) {
            try {
                await rejectReserva({ variables: { id, motivoRechazo } });
                Swal.fire('Rechazada', 'La reserva ha sido rechazada.', 'success');
            } catch (err: any) {
                Swal.fire('Error', err.message, 'error');
            }
        }
    };

    const handleCancel = async (item: Reserva) => {
        const horasRestantes = differenceInHours(new Date(item.horaInicio), new Date());
        if (horasRestantes < 24) {
            Swal.fire('No permitido', 'Solo se pueden cancelar reservas con al menos 24 horas de anticipación.', 'warning');
            return;
        }

        const result = await Swal.fire({
            title: '¿Cancelar esta reserva?',
            text: 'Esta acción no se puede deshacer.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, cancelar',
            cancelButtonText: 'No',
        });
        if (result.isConfirmed) {
            try {
                await cancelReserva({ variables: { id: item.id } });
                Swal.fire('Cancelada', 'La reserva ha sido cancelada.', 'success');
            } catch (err: any) {
                Swal.fire('Error', err.message, 'error');
            }
        }
    };

    const handleMarkInasistencia = async (id: string) => {
        const result = await Swal.fire({
            title: '¿Marcar Inasistencia?',
            text: 'El usuario no se presentó a la reserva.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, marcar',
            cancelButtonText: 'No',
        });
        if (result.isConfirmed) {
            try {
                await markInasistencia({ variables: { id } });
                Swal.fire('Marcada', 'La reserva ha sido marcada como inasistencia.', 'success');
            } catch (err: any) {
                Swal.fire('Error', err.message, 'error');
            }
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormState(prevState => ({ ...prevState, [name]: value }));
    };

    const handleSlotSelect = ({ start, end }: { start: Date; end: Date }) => {
        if (!hasPermission('crear_reserva')) {
            Swal.fire('Sin permiso', 'No tienes permiso para crear reservas.', 'warning');
            return;
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const selectedDate = new Date(start);
        selectedDate.setHours(0, 0, 0, 0);

        if (selectedDate < today) {
            Swal.fire('Fecha no válida', 'No se pueden crear reservas en días pasados.', 'warning');
            return;
        }

        setCurrentDate(start);
        setFormState(prevState => ({
            ...prevState,
            horaInicio: format(start, 'HH:mm'),
            horaFin: format(end, 'HH:mm'),
        }));
        setIsModalOpen(true);
    };

    const eventStyleGetter = (event: ReservaEvent) => {
        const isMine = String(event.resource.usuario.id) === String(user?.id);
        let backgroundColor = event.resource?.estadoReserva?.colorHex || '#0d6efd';

        const espaciosGestionadosIds = encargadosData?.espaciosByEncargado?.map((e: any) => String(e.id)) || [];
        const isManaged = espaciosGestionadosIds.includes(String(event.resource.espacio.id));

        if (!isMine && !isManaged) {
            backgroundColor = '#6c757d';
        }

        return {
            style: {
                backgroundColor,
                borderColor: backgroundColor,
                color: '#fff',
                borderRadius: '8px',
                opacity: (!isMine && !isManaged) ? 0.8 : 1,
            },
        };
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const combineDateTime = (date: Date, timeStr: string) => {
            const [h, m] = timeStr.split(':').map(Number);
            const d = new Date(date);
            d.setHours(h ?? 0, m ?? 0, 0, 0);
            return d.toISOString();
        };

        const jsDay = getDay(currentDate);
        const dayOfWeek = jsDay === 0 ? 6 : jsDay - 1;

        console.log('🔍 [DEBUG ENCARGADO] 1. Validación de Día');
        console.log(`   - JS Day: ${jsDay} -> Backend Day: ${dayOfWeek}`);

        const horariosSpace = horariosData?.allHorariosEspacio?.filter((h: HorarioEspacio) => h.espacio.id === formState.espacioId) || [];
        const horariosDelDia = horariosSpace.filter((h: HorarioEspacio) => Number(h.diaSemana) === dayOfWeek && h.activo);

        if (horariosDelDia.length === 0) {
            Swal.fire('Horario no disponible', 'El espacio no está habilitado para reservas en este día.', 'error');
            return;
        }

        const [startH, startM] = formState.horaInicio.split(':').map(Number);
        const [endH, endM] = formState.horaFin.split(':').map(Number);

        const requestStart = startH * 60 + startM;
        const requestEnd = endH * 60 + endM;

        console.log('🔍 [DEBUG ENCARGADO] 3. Validando Rangos');
        const fitsInSchedule = horariosDelDia.some((horario: HorarioEspacio) => {
            const [limitStartH, limitStartM] = horario.horarioInicio.split(':').map(Number);
            const [limitEndH, limitEndM] = horario.horarioFin.split(':').map(Number);
            const limitStart = limitStartH * 60 + limitStartM;
            const limitEnd = limitEndH * 60 + limitEndM;
            const fits = requestStart >= limitStart && requestEnd <= limitEnd;
            return fits;
        });

        if (!fitsInSchedule) {
            const availableHours = horariosDelDia
                .map((h: HorarioEspacio) => `${h.horarioInicio} - ${h.horarioFin}`)
                .join(' o ');
            Swal.fire('Fuera de horario', `La reserva debe estar dentro de: ${availableHours}.`, 'error');
            return;
        }

        const espacioSeleccionado = espaciosData?.allEspacios.find(e => e.id === formState.espacioId);
        if (espacioSeleccionado && formState.cantidadPersonas) {
            if (Number(formState.cantidadPersonas) > espacioSeleccionado.capacidad) {
                Swal.fire('Capacidad excedida', `El espacio solo permite ${espacioSeleccionado.capacidad} personas.`, 'error');
                return;
            }
        }

        const horaInicioIso = formState.horaInicio ? combineDateTime(currentDate, formState.horaInicio) : '';
        const horaFinIso = formState.horaFin ? combineDateTime(currentDate, formState.horaFin) : '';

        try {
            const { data }: any = await createReserva({
                variables: {
                    ...formState,
                    cantidadPersonas: Number(formState.cantidadPersonas),
                    espacioId: formState.espacioId,
                    horaInicio: horaInicioIso,
                    horaFin: horaFinIso,
                },
            });

            console.log('🔍 [DEBUG ENCARGADO] 4. Respuesta Backend', data);

            if (data?.createReserva?.success) {
                handleCloseModal();
                Swal.fire(data.createReserva.message.includes('espera') ? 'Lista de Espera' : 'Solicitud Enviada', data.createReserva.message, data.createReserva.message.includes('espera') ? 'warning' : 'success');
            } else {
                Swal.fire('Error', data?.createReserva?.message || 'No se pudo crear la reserva.', 'error');
            }
        } catch (err: any) {
            Swal.fire('Error', err.message || 'Hubo un problema al crear la solicitud.', 'error');
        }
    };

    const navigateDate = (action: 'PREV' | 'NEXT' | 'TODAY') => {
        if (action === 'TODAY') {
            setCurrentDate(new Date());
            return;
        }
        if (currentView === Views.MONTH) {
            setCurrentDate(prev => addMonths(prev, action === 'NEXT' ? 1 : -1));
        } else if (currentView === Views.WEEK || currentView === Views.AGENDA) {
            setCurrentDate(prev => addWeeks(prev, action === 'NEXT' ? 1 : -1));
        } else {
            setCurrentDate(prev => addDays(prev, action === 'NEXT' ? 1 : -1));
        }
    };

    const CustomToolbar: React.FC<ToolbarProps> = ({ label, date, localizer, onNavigate }) => {
        const goToPrev = () => onNavigate('PREV');
        const goToNext = () => onNavigate('NEXT');
        const goToToday = () => onNavigate('TODAY');
        const formattedLabel = localizer.format(date, 'MMMM yyyy', 'es');

        return (
            <div className="rbc-toolbar custom-toolbar">
                <div className="rbc-btn-group">
                    <button type="button" onClick={goToPrev}>Anterior</button>
                    <button type="button" onClick={goToToday}>Hoy</button>
                    <button type="button" onClick={goToNext}>Siguiente</button>
                </div>
                <span className="rbc-toolbar-label">{formattedLabel || label}</span>
            </div>
        );
    };

    const parseHora = (date: Date, hora: string) => {
        if (!hora) return new Date(date);
        if (hora.split(':').length === 2) {
            return parse(hora, 'HH:mm', date);
        }
        return parse(hora, 'HH:mm:ss', date);
    };

    const getHorarioDia = (fecha: Date, espacioId?: string) => {
        if (!espacioId) return [];
        const dia = getDay(fecha);
        const horarios = horariosData?.allHorariosEspacio?.filter(h => h.espacio.id === espacioId) ?? [];
        const horariosDelDia = horarios.filter(h => Number(h.diaSemana) === dia);
        return horariosDelDia;
    };

    const buildAvailability = (date: Date, espacioId?: string) => {
        if (!espacioId) return [];
        const reservasDelDia = (data?.allReservas ?? [])
            .filter(r => r.espacio.id === espacioId)
            .filter(r => isSameDay(new Date(r.horaInicio), date))
            .map(r => ({
                start: new Date(r.horaInicio),
                end: new Date(r.horaFin),
            }))
            .sort((a, b) => a.start.getTime() - b.start.getTime());

        const ventanas = getHorarioDia(date, espacioId);
        if (!ventanas || ventanas.length === 0) return [];
        const slots: { start: Date; end: Date }[] = [];

        ventanas.forEach((ventana: any) => {
            const ventanaInicio = parseHora(date, ventana.horarioInicio);
            const ventanaFin = parseHora(date, ventana.horarioFin);
            let cursor = ventanaInicio;
            reservasDelDia.forEach(({ start, end }) => {
                const solapadoInicio = dateMax([cursor, dateMax([ventanaInicio, start])]);
                const solapadoFin = dateMin([ventanaFin, end]);
                if (solapadoInicio < solapadoFin && solapadoInicio > cursor) {
                    slots.push({ start: cursor, end: solapadoInicio });
                } else if (start > cursor && start < ventanaFin) {
                    slots.push({ start: cursor, end: dateMin([start, ventanaFin]) });
                }
                if (end > cursor) {
                    cursor = dateMax([cursor, end, ventanaInicio]);
                }
            });
            if (cursor < ventanaFin) {
                slots.push({ start: cursor, end: ventanaFin });
            }
        });
        return slots;
    };

    const availableSlots = buildAvailability(currentDate, filters.espacioId);
    const selectedDateForModal = currentDate;
    const modalSlots = buildAvailability(selectedDateForModal, formState.espacioId);
    const targetEspacioId = formState.espacioId || filters.espacioId;
    const horariosEspacioSeleccionado = horariosData?.allHorariosEspacio?.filter(
        (h) => String(h.espacio.id) === String(targetEspacioId)
    ) ?? [];
    const horariosOrdenados = [...horariosEspacioSeleccionado].sort((a, b) => a.diaSemana - b.diaSemana);

    const columns: Column<Reserva>[] = [
        { header: 'Código', accessor: 'codigo' },
        { header: 'Espacio', cell: (item) => item.espacio.nombre },
        { header: 'Solicitante', cell: (item) => `${item.usuario.nombre} ${item.usuario.apellido}` },
        { header: 'Carrera', cell: (item) => getCarreraLabel(item.usuario.carrera) },
        { header: 'Fecha Reserva', cell: (item) => format(new Date(item.horaInicio), 'dd/MM/yyyy') },
        { header: 'Horario', cell: (item) => `${format(new Date(item.horaInicio), 'HH:mm')} - ${format(new Date(item.horaFin), 'HH:mm')}` },
        {
            header: 'Estado', cell: (item) => (
                <span className="status-badge" style={{ backgroundColor: item.estadoReserva.colorHex }}>
                    {item.estadoReserva.nombre}
                </span>
            )
        },
        {
            header: 'Acciones',
            cell: (item) => (
                <div className="action-buttons">
                    <RequirePermission permission="ver_detalle_reserva">
                        <button className="btn-icon btn-view" onClick={() => handleOpenDetailModal(item)} title="Ver Detalles">
                            <FaEye />
                        </button>
                    </RequirePermission>
                    {item.estadoReserva.nombre.toLowerCase() === 'pendiente' && (
                        (managedData?.myManagedSpaceReservations?.some((r: any) => r.id === item.id)) && (
                            <button className="btn-icon btn-approve" onClick={() => handleApprove(item.id)} title="Aprobar">
                                <FaCheck />
                            </button>
                        )
                    )}
                    {(item.estadoReserva.nombre.toLowerCase() === 'pendiente' || item.estadoReserva.nombre.toLowerCase() === 'en espera') && (
                        (managedData?.myManagedSpaceReservations?.some((r: any) => r.id === item.id)) && (
                            <button className="btn-icon btn-reject" onClick={() => handleReject(item.id)} title="Rechazar">
                                <FaTimes />
                            </button>
                        )
                    )}
                    {(['Pendiente', 'Confirmada'].includes(item.estadoReserva.nombre) && differenceInMinutes(new Date(), new Date(item.horaInicio)) >= 20) && (
                        managedData?.myManagedSpaceReservations?.some((r: any) => r.id === item.id) && (
                            <button className="btn-icon btn-reject" onClick={() => handleMarkInasistencia(item.id)} title="Marcar Inasistencia" style={{ backgroundColor: '#ffc107', color: '#000' }}>
                                <FaUserSlash />
                            </button>
                        )
                    )}
                    {(item.estadoReserva.nombre.toLowerCase() === 'pendiente' || item.estadoReserva.nombre.toLowerCase() === 'confirmada') && (
                        (String(item.usuario.id) === String(user?.id) || managedData?.myManagedSpaceReservations?.some((r: any) => r.id === item.id)) && (
                            <button className="btn-icon btn-cancel" onClick={() => handleCancel(item)} title="Cancelar">
                                <FaBan />
                            </button>
                        )
                    )}
                </div>
            ),
        },
    ];

    return (
        <div className="dashboard-layout">
            <Sidebar />
            <main className="dashboard-main-content">
                <TopBar />
                <div className="dashboard-page-content">
                    <div className="reservas-view">
                        <div className="reservas-header">
                            <div>
                                <h1 className="reservas-title">Gestión de Reservas - Encargado</h1>
                                <p className="reservas-subtitle">Administra los espacios asignados y tus reservas.</p>
                                <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '5px' }}>
                                    Espacios gestionados: {encargadosData?.espaciosByEncargado?.length || 0} |
                                    Reservas totales cargadas: {allReservas.length}
                                </div>
                            </div>
                        </div>

                        <div className="reservas-tabs">
                            <button
                                className={`tab-button ${activeTab === 'lista' ? 'active' : ''}`}
                                onClick={() => setActiveTab('lista')}
                            >
                                Lista de Reservas
                            </button>
                            <button
                                className={`tab-button ${activeTab === 'asignacion-masiva' ? 'active' : ''}`}
                                onClick={() => setActiveTab('asignacion-masiva')}
                            >
                                Asignación Masiva
                            </button>
                        </div>

                        {activeTab === 'lista' && (
                            <>
                                <div className="filters-container">
                                    <select name="espacioId" value={filters.espacioId} onChange={handleFilterChange}>
                                        <option value="">Todos los Espacios</option>
                                        {espaciosData?.allEspacios.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}
                                    </select>
                                    <select name="estadoId" value={filters.estadoId} onChange={handleFilterChange}>
                                        <option value="">Todos los Estados</option>
                                        {estadosData?.allEstadosReserva.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}
                                    </select>
                                </div>

                                {filters.espacioId && (
                                    <div className="availability-panel">
                                        <h3>Horarios disponibles para {espaciosData?.allEspacios.find(e => e.id === filters.espacioId)?.nombre}</h3>
                                        <p className="availability-date">Día seleccionado: {format(currentDate, 'dd/MM/yyyy')}</p>
                                        {availableSlots.length === 0 && <p className="availability-empty">No hay horarios libres en este día.</p>}
                                        {availableSlots.length > 0 && (
                                            <ul className="availability-list">
                                                {availableSlots.map((slot, idx) => (
                                                    <li key={idx}>
                                                        {format(slot.start, 'HH:mm')} - {format(slot.end, 'HH:mm')}
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                )}

                                <div className="calendar-container">
                                    <h2 className="section-title">Calendario de reservas</h2>
                                    <CalendarComponent
                                        culture="es"
                                        localizer={localizer}
                                        date={currentDate}
                                        events={(allReservas).map<ReservaEvent>((reserva) => ({
                                            title: `${reserva.espacio.nombre} • ${reserva.usuario.nombre} ${reserva.usuario.apellido}`,
                                            start: new Date(reserva.horaInicio),
                                            end: new Date(reserva.horaFin),
                                            resource: reserva,
                                        }))}
                                        startAccessor="start"
                                        endAccessor="end"
                                        views={[Views.MONTH, Views.WEEK, Views.DAY, Views.AGENDA]}
                                        messages={calendarMessages}
                                        eventPropGetter={eventStyleGetter}
                                        onSelectEvent={(event: ReservaEvent) => handleOpenDetailModal(event.resource)}
                                        selectable={true}
                                        popup
                                        onSelectSlot={handleSlotSelect}
                                        onView={(view: string) => setCurrentView(view)}
                                        onNavigate={() => { }}
                                        components={{ toolbar: (props: any) => <CustomToolbar {...props} currentView={currentView} onNavigate={navigateDate} /> }}
                                        style={{ height: 650, marginBottom: '1.5rem' }}
                                    />
                                </div>

                                {loading && <p className="loading-message">Cargando reservas...</p>}
                                {error && <p className="error-message">Error al cargar los datos: {error.message}</p>}
                                {!loading && !error && (
                                    <Tabla columns={columns} data={reservasForTable} />
                                )}

                                {isModalOpen && (
                                    <div className="modal-overlay">
                                        <div className="modal-content">
                                            <form onSubmit={handleSubmit}>
                                                <div className="modal-header">
                                                    <h2>Solicitar Reserva de Espacio</h2>
                                                    <button type="button" onClick={handleCloseModal} className="modal-close-button">&times;</button>
                                                </div>
                                                <div className="modal-body">
                                                    <div className="form-grid">
                                                        <div className="form-group full-width">
                                                            <label htmlFor="espacioId">Espacio</label>
                                                            <select id="espacioId" name="espacioId" value={formState.espacioId} onChange={handleInputChange} required>
                                                                <option value="" disabled>Selecciona un espacio</option>
                                                                {availableSpaces.map((espacio) => (
                                                                    <option key={espacio.id} value={espacio.id}>{espacio.nombre} ({espacio.edificio.nombre})</option>
                                                                ))}
                                                            </select>
                                                            {formState.espacioId && (() => {
                                                                const sp = espaciosData?.allEspacios.find(e => e.id === formState.espacioId);
                                                                return sp ? (
                                                                    <div style={{ marginTop: '5px', fontSize: '0.9rem', color: '#666' }}>
                                                                        <p><strong>Anticipación mínima:</strong> {sp.anticipacionMinDias} día(s)</p>
                                                                        <p><strong>Capacidad máxima:</strong> {sp.capacidad} personas</p>
                                                                    </div>
                                                                ) : null;
                                                            })()}
                                                        </div>
                                                        <div className="form-group">
                                                            <label htmlFor="cantidadPersonas">Nº Asistentes</label>
                                                            <input type="number" id="cantidadPersonas" name="cantidadPersonas" value={formState.cantidadPersonas} onChange={handleInputChange} min="1" required />
                                                        </div>
                                                        <div className="form-group">
                                                            <label htmlFor="horaInicio">Hora de Inicio</label>
                                                            <input type="time" id="horaInicio" name="horaInicio" value={formState.horaInicio} onChange={handleInputChange} required />
                                                        </div>
                                                        <div className="form-group">
                                                            <label htmlFor="horaFin">Hora de Fin</label>
                                                            <input type="time" id="horaFin" name="horaFin" value={formState.horaFin} onChange={handleInputChange} required />
                                                        </div>
                                                        <div className="form-group full-width">
                                                            <label htmlFor="motivo">Motivo de la Reserva</label>
                                                            <textarea id="motivo" name="motivo" value={formState.motivo} onChange={handleInputChange} required></textarea>
                                                        </div>
                                                        {formState.espacioId && (
                                                            <div className="availability-panel modal-availability">
                                                                <h3>Horarios del espacio</h3>
                                                                {loadingHorarios && <p className="loading-text">Cargando horarios...</p>}
                                                                {errorHorarios && <p className="error-text">Error al cargar horarios</p>}
                                                                {!loadingHorarios && !errorHorarios && horariosOrdenados.length > 0 ? (
                                                                    <ul className="availability-list horarios-list">
                                                                        {horariosOrdenados.map((h) => h && (
                                                                            <li key={h.id}>
                                                                                <strong>{h.diaSemanaDisplay ?? `Día ${h.diaSemana}`}:</strong>{' '}
                                                                                {h.horarioInicio} - {h.horarioFin}
                                                                            </li>
                                                                        ))}
                                                                    </ul>
                                                                ) : (
                                                                    !loadingHorarios && !errorHorarios && <p className="empty-text">No hay horarios configurados para este espacio.</p>
                                                                )}

                                                                {modalSlots.length > 0 && (
                                                                    <div className="modal-availability-note">
                                                                        <p className="availability-date">Día seleccionado en calendario: {format(selectedDateForModal, 'dd/MM/yyyy')}</p>
                                                                        <p className="availability-empty">Selecciona la hora dentro de estos rangos y de los huecos libres.</p>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="modal-footer">
                                                    <button type="button" onClick={handleCloseModal} className="btn btn-secondary" disabled={creating}>Cancelar</button>
                                                    <button type="submit" className="btn btn-primary" disabled={creating}>
                                                        {creating ? 'Enviando...' : 'Enviar Solicitud'}
                                                    </button>
                                                </div>
                                            </form>
                                        </div>
                                    </div>
                                )}

                                {isDetailModalOpen && selectedReserva && (
                                    <div className="modal-overlay" onClick={handleCloseDetailModal}>
                                        <div className="modal-content modal-details" onClick={(e) => e.stopPropagation()}>
                                            <div className="modal-header">
                                                <h2>Detalles de la Reserva</h2>
                                                <button onClick={handleCloseDetailModal} className="modal-close-button">&times;</button>
                                            </div>
                                            <div className="modal-body">
                                                <p><strong>Código:</strong> {selectedReserva.codigo}</p>
                                                <p><strong>Espacio:</strong> {selectedReserva.espacio.nombre}</p>
                                                <p><strong>Solicitante:</strong> {`${selectedReserva.usuario.nombre} ${selectedReserva.usuario.apellido}`}</p>
                                                {selectedReserva.usuario.carrera && <p><strong>Carrera:</strong> {getCarreraLabel(selectedReserva.usuario.carrera)}</p>}
                                                <p><strong>Fecha Solicitud:</strong> {format(new Date(selectedReserva.fechaSolicitud), 'dd/MM/yyyy HH:mm')}</p>
                                                <p><strong>Horario:</strong> {`${format(new Date(selectedReserva.horaInicio), 'dd/MM/yyyy HH:mm')} a ${format(new Date(selectedReserva.horaFin), 'dd/MM/yyyy HH:mm')}`}</p>
                                                <p><strong>Motivo:</strong> {selectedReserva.motivo}</p>
                                                <hr />
                                                <p><strong>Estado:</strong> <span className="status-badge" style={{ backgroundColor: selectedReserva.estadoReserva.colorHex }}>{selectedReserva.estadoReserva.nombre}</span></p>
                                                {selectedReserva.aprobadoPor && (
                                                    <p><strong>Gestionado por:</strong> {`${selectedReserva.aprobadoPor.nombre} ${selectedReserva.aprobadoPor.apellido}`}</p>
                                                )}
                                                {selectedReserva.fechaAprobacion && (
                                                    <p><strong>Fecha de Gestión:</strong> {format(new Date(selectedReserva.fechaAprobacion), 'dd/MM/yyyy HH:mm')}</p>
                                                )}
                                                {selectedReserva.motivoRechazo && (
                                                    <p><strong>Motivo del Rechazo:</strong> {selectedReserva.motivoRechazo}</p>
                                                )}
                                            </div>
                                            <div className="modal-footer">
                                                <button type="button" onClick={handleCloseDetailModal} className="btn btn-secondary">Cerrar</button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}

                        {activeTab === 'asignacion-masiva' && (
                            <AsignacionMasivaTab />
                        )}

                    </div>
                </div>
            </main>
        </div>
    );
};
