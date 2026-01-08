import React, { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { GET_REPORTE_RESERVAS } from '../../../graphql/queries/reporte.query';
import { GET_ALL_ESPACIOS } from '../../../graphql/queries/espacio.query';
import { GET_ESPACIOS_BY_ENCARGADO } from '../../../graphql/queries/encargado_espacio.query';
import { GET_ALL_ESTADOS_RESERVA } from '../../../graphql/queries/estado_reserva.query';
import type { ReporteReservasResponse, ReporteReserva } from '../../../types/reporte.types';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Swal from 'sweetalert2';
import logoUno from '../../../assets/logo_uno.png';
import { useAuth } from '../../../app/providers/AuthProvider';

const ITEMS_PER_PAGE = 20;

const ReporteReservas: React.FC = () => {
    const { user } = useAuth();
    const isEncargado = user?.rol?.nombre === 'Encargado';

    const [startDate, setStartDate] = useState('2024-01-01');
    const [endDate, setEndDate] = useState('2025-12-31');
    const [selectedEspacioId, setSelectedEspacioId] = useState<string>('');
    const [selectedEstadoId, setSelectedEstadoId] = useState<string>('');
    const [currentPage, setCurrentPage] = useState(1);

    // Fetch Filter Data
    const { data: dataAllEspacios } = useQuery<{ allEspacios: any[] }>(GET_ALL_ESPACIOS, {
        skip: isEncargado
    });

    const { data: dataMyEspacios } = useQuery<{ espaciosByEncargado: any[] }>(GET_ESPACIOS_BY_ENCARGADO, {
        variables: { usuarioId: user?.id },
        skip: !isEncargado || !user?.id
    });

    const espaciosDisponibles = isEncargado
        ? dataMyEspacios?.espaciosByEncargado || []
        : dataAllEspacios?.allEspacios || [];

    const { data: dataEstados } = useQuery<{ allEstadosReserva: any[] }>(GET_ALL_ESTADOS_RESERVA);

    const { data, loading, error, refetch } = useQuery<ReporteReservasResponse>(GET_REPORTE_RESERVAS, {
        variables: {
            startDate,
            endDate,
            espacioId: selectedEspacioId || undefined,
            estadoId: selectedEstadoId || undefined
        },
        fetchPolicy: 'network-only'
    });

    const handleSearch = () => {
        setCurrentPage(1); // Reset to first page on new search
        refetch({
            startDate,
            endDate,
            espacioId: selectedEspacioId || undefined,
            estadoId: selectedEstadoId || undefined
        });
    };

    const formatTime = (time: string) => {
        if (!time) return '';
        if (time.includes('T') || time.includes(' ')) {
            const date = new Date(time);
            if (!isNaN(date.getTime())) {
                return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
            }
            const parts = time.split(' ');
            if (parts.length > 1) {
                time = parts[1];
            }
        }
        const [hours, minutes] = time.split(':');
        return `${hours}:${minutes}`;
    };

    const formatDate = (val: string) => {
        if (!val) return '';
        let date = new Date(val);
        if (isNaN(date.getTime())) {
            date = new Date(Number(val));
        }
        if (isNaN(date.getTime())) return val;
        return date.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
    };

    const exportToExcel = () => {
        if (!data?.reporteReservas || data.reporteReservas.length === 0) {
            Swal.fire('Info', 'No hay datos para exportar', 'info');
            return;
        }

        const ws = XLSX.utils.json_to_sheet(data.reporteReservas.map((r: ReporteReserva) => ({
            Codigo: r.codigo,
            Fecha: r.fechaSolicitudFormateada || formatDate(r.fechaSolicitud),
            Inicio: r.fechaInicioFormateada ? r.fechaInicioFormateada.split(' ')[1] : formatTime(r.horaInicio),
            Fin: r.fechaFinFormateada ? r.fechaFinFormateada.split(' ')[1] : formatTime(r.horaFin),
            Personas: r.cantidadPersonas,
            Motivo: r.motivo,
            Usuario: `${r.usuario.nombre} ${r.usuario.apellido}`,
            Espacio: r.espacio.nombre,
            Estado: r.estadoReserva.nombre
        })));

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Reservas");
        XLSX.writeFile(wb, "Reporte_Reservas.xlsx");
    };

    const exportToPDF = () => {
        if (!data?.reporteReservas || data.reporteReservas.length === 0) {
            Swal.fire('Info', 'No hay datos para exportar', 'info');
            return;
        }

        const doc = new jsPDF();

        // Add Logo (Left)
        const imgWidth = 35;
        const imgHeight = 35;
        try {
            doc.addImage(logoUno, 'PNG', 14, 10, imgWidth, imgHeight);
        } catch (e) {
            console.error("Error adding logo", e);
        }

        // Add Title (Right)
        doc.setFontSize(18);
        doc.setTextColor(40);
        doc.text("Reporte de Reservas", 195, 20, { align: 'right' });

        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`Generado: ${new Date().toLocaleDateString('es-ES')} ${new Date().toLocaleTimeString('es-ES')}`, 195, 28, { align: 'right' });
        doc.text(`Rango: ${startDate} - ${endDate}`, 195, 34, { align: 'right' });

        autoTable(doc, {
            head: [['Código', 'Fecha', 'Inicio', 'Fin', 'Usuario', 'Espacio', 'Estado']],
            body: data.reporteReservas.map((r: ReporteReserva) => [
                r.codigo,
                r.fechaSolicitudFormateada || formatDate(r.fechaSolicitud),
                r.fechaInicioFormateada ? r.fechaInicioFormateada.split(' ')[1] : formatTime(r.horaInicio),
                r.fechaFinFormateada ? r.fechaFinFormateada.split(' ')[1] : formatTime(r.horaFin),
                `${r.usuario.nombre} ${r.usuario.apellido}`,
                r.espacio.nombre,
                r.estadoReserva.nombre
            ]),
            startY: 50,
            theme: 'grid',
            headStyles: { fillColor: [66, 139, 202] },
            styles: { fontSize: 9, cellPadding: 3 },
            alternateRowStyles: { fillColor: [245, 245, 245] }
        });

        doc.save("Reporte_Reservas.pdf");
    };

    // Pagination Logic
    const fullData = data?.reporteReservas || [];
    const totalItems = fullData.length;
    const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
    const paginatedData = fullData.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    if (loading) return <p>Cargando reporte...</p>;
    if (error) return <p>Error al cargar reporte: {error.message}</p>;

    return (
        <div className="report-container">
            <h2>Reporte de Reservas</h2>
            <div className="filters">
                <label>
                    Desde:
                    <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
                </label>
                <label>
                    Hasta:
                    <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
                </label>

                <div className="filter-group">
                    <label>Espacio</label>
                    <select
                        value={selectedEspacioId}
                        onChange={(e) => setSelectedEspacioId(e.target.value)}
                    >
                        <option value="">Todos los espacios</option>
                        {espaciosDisponibles.map((espacio: any) => (
                            <option key={espacio.id} value={espacio.id}>
                                {espacio.nombre}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="filter-group">
                    <label>Estado</label>
                    <select
                        value={selectedEstadoId}
                        onChange={(e) => setSelectedEstadoId(e.target.value)}
                    >
                        <option value="">Todos los estados</option>
                        {dataEstados?.allEstadosReserva?.map((estado: any) => (
                            <option key={estado.id} value={estado.id}>
                                {estado.nombre}
                            </option>
                        ))}
                    </select>
                </div>

                <button onClick={handleSearch}>Filtrar</button>
            </div>

            <div className="actions">
                <button onClick={exportToExcel} className="btn-export excel">Exportar Excel</button>
                <button onClick={exportToPDF} className="btn-export pdf">Exportar PDF</button>
            </div>

            <table className="report-table">
                <thead>
                    <tr>
                        <th>Código</th>
                        <th>Fecha</th>
                        <th>Hora Inicio</th>
                        <th>Hora Fin</th>
                        <th>Usuario</th>
                        <th>Espacio</th>
                        <th>Estado</th>
                    </tr>
                </thead>
                <tbody>
                    {paginatedData.map((r: ReporteReserva) => (
                        <tr key={r.id}>
                            <td>{r.codigo}</td>
                            <td>{r.fechaSolicitudFormateada || formatDate(r.fechaSolicitud)}</td>
                            <td>{r.fechaInicioFormateada ? r.fechaInicioFormateada.split(' ')[1] : formatTime(r.horaInicio)}</td>
                            <td>{r.fechaFinFormateada ? r.fechaFinFormateada.split(' ')[1] : formatTime(r.horaFin)}</td>
                            <td>{r.usuario.nombre} {r.usuario.apellido}</td>
                            <td>{r.espacio.nombre}</td>
                            <td>
                                <span style={{
                                    padding: '4px 8px',
                                    borderRadius: '12px',
                                    fontSize: '0.85em',
                                    backgroundColor: r.estadoReserva.nombre === 'Aprobada' ? '#d4edda' :
                                        r.estadoReserva.nombre === 'Pendiente' ? '#fff3cd' :
                                            r.estadoReserva.nombre === 'Rechazada' ? '#f8d7da' : '#e2e3e5',
                                    color: r.estadoReserva.nombre === 'Aprobada' ? '#155724' :
                                        r.estadoReserva.nombre === 'Pendiente' ? '#856404' :
                                            r.estadoReserva.nombre === 'Rechazada' ? '#721c24' : '#383d41'
                                }}>
                                    {r.estadoReserva.nombre}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="pagination">
                    <button
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                    >
                        Anterior
                    </button>
                    <span>Página {currentPage} de {totalPages}</span>
                    <button
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                    >
                        Siguiente
                    </button>
                </div>
            )}
        </div>
    );
};

export default ReporteReservas;
