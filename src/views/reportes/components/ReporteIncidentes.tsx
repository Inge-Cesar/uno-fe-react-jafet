import React, { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { GET_REPORTE_INCIDENTES } from '../../../graphql/queries/reporte.query';
import { GET_ALL_ESPACIOS } from '../../../graphql/queries/espacio.query';
import { GET_ESPACIOS_BY_ENCARGADO } from '../../../graphql/queries/encargado_espacio.query';
import { GET_ALL_ESTADOS_INCIDENTE } from '../../../graphql/queries/estado_incidente.query';
import type { ReporteIncidentesResponse, ReporteIncidente } from '../../../types/reporte.types';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Swal from 'sweetalert2';
import logoUno from '../../../assets/logo_uno.png';
import { useAuth } from '../../../app/providers/AuthProvider';

const ITEMS_PER_PAGE = 20;

const ReporteIncidentes: React.FC = () => {
    const { user } = useAuth();
    const isEncargado = user?.rol?.nombre === 'Encargado';

    const [startDate, setStartDate] = useState('2024-01-01');
    const [endDate, setEndDate] = useState('2025-12-31');
    const [selectedEspacioId, setSelectedEspacioId] = useState<string>('');
    const [selectedEstadoId, setSelectedEstadoId] = useState<string>('');
    const [selectedSeveridad, setSelectedSeveridad] = useState<string>('');
    const [currentPage, setCurrentPage] = useState(1);

    // Fetch Filters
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

    const { data: dataEstados } = useQuery<{ allEstadosIncidente: any[] }>(GET_ALL_ESTADOS_INCIDENTE);

    const { data, loading, error, refetch } = useQuery<ReporteIncidentesResponse>(GET_REPORTE_INCIDENTES, {
        variables: {
            startDate,
            endDate,
            espacioId: selectedEspacioId || undefined,
            estadoId: selectedEstadoId || undefined,
            severidad: selectedSeveridad || undefined
        },
        fetchPolicy: 'network-only'
    });

    const handleSearch = () => {
        setCurrentPage(1);
        refetch({
            startDate,
            endDate,
            espacioId: selectedEspacioId || undefined,
            estadoId: selectedEstadoId || undefined,
            severidad: selectedSeveridad || undefined
        });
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
        if (!data?.reporteIncidentes || data.reporteIncidentes.length === 0) {
            Swal.fire('Info', 'No hay datos para exportar', 'info');
            return;
        }

        const ws = XLSX.utils.json_to_sheet(data.reporteIncidentes.map((i: ReporteIncidente) => ({
            Descripcion: i.descripcion,
            Fecha: i.fechaReporteFormateada || formatDate(i.fechaReporte),
            Severidad: i.severidad,
            Responsabilidad: i.responsabilidad,
            Costo: i.costoEstimado,
            Reserva: i.reserva?.codigo || 'N/A',
            Espacio: i.reserva?.espacio?.nombre || 'N/A',
            ReportadoPor: `${i.reportadoPor.nombre} ${i.reportadoPor.apellido}`,
            Estado: i.estadoIncidente.nombre
        })));

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Incidentes");
        XLSX.writeFile(wb, "Reporte_Incidentes.xlsx");
    };

    const exportToPDF = () => {
        if (!data?.reporteIncidentes || data.reporteIncidentes.length === 0) {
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
        doc.text("Reporte de Incidentes", 195, 20, { align: 'right' });

        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`Generado: ${new Date().toLocaleDateString('es-ES')}`, 195, 28, { align: 'right' });
        doc.text(`Rango: ${startDate} - ${endDate}`, 195, 34, { align: 'right' });

        autoTable(doc, {
            head: [['Desc.', 'Fecha', 'Sev.', 'Resp.', 'Costo', 'Reserva', 'Rep. Por', 'Estado']],
            body: data.reporteIncidentes.map((i: ReporteIncidente) => [
                i.descripcion,
                i.fechaReporteFormateada || formatDate(i.fechaReporte),
                i.severidad,
                i.responsabilidad,
                i.costoEstimado || 0,
                i.reserva?.codigo || 'N/A',
                `${i.reportadoPor.nombre} ${i.reportadoPor.apellido}`,
                i.estadoIncidente.nombre
            ]),
            startY: 50,
            theme: 'grid',
            headStyles: { fillColor: [220, 53, 69] },
            styles: { fontSize: 9, cellPadding: 3 },
            alternateRowStyles: { fillColor: [245, 245, 245] }
        });

        doc.save("Reporte_Incidentes.pdf");
    };

    // Pagination Logic
    const fullData = data?.reporteIncidentes || [];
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
            <h2>Reporte de Incidentes</h2>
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

                <label>
                    Severidad:
                    <select value={selectedSeveridad} onChange={e => setSelectedSeveridad(e.target.value)}>
                        <option value="">Todas</option>
                        <option value="Alta">Alta</option>
                        <option value="Media">Media</option>
                        <option value="Baja">Baja</option>
                    </select>
                </label>

                <div className="filter-group">
                    <label>Estado</label>
                    <select
                        value={selectedEstadoId}
                        onChange={(e) => setSelectedEstadoId(e.target.value)}
                    >
                        <option value="">Todos los estados</option>
                        {dataEstados?.allEstadosIncidente?.map((estado: any) => (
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
                        <th>Descripción</th>
                        <th>Fecha</th>
                        <th>Severidad</th>
                        <th>Responsabilidad</th>
                        <th>Costo</th>
                        <th>Reserva</th>
                        <th>Reportado Por</th>
                        <th>Estado</th>
                    </tr>
                </thead>
                <tbody>
                    {paginatedData.map((i: ReporteIncidente) => (
                        <tr key={i.id}>
                            <td>{i.descripcion}</td>
                            <td>{i.fechaReporteFormateada || formatDate(i.fechaReporte)}</td>
                            <td>{i.severidad}</td>
                            <td>{i.responsabilidad}</td>
                            <td>{i.costoEstimado || '-'}</td>
                            <td>{i.reserva?.codigo || 'N/A'}</td>
                            <td>{i.reportadoPor.nombre} {i.reportadoPor.apellido}</td>
                            <td>
                                <span style={{
                                    padding: '4px 8px',
                                    borderRadius: '12px',
                                    fontSize: '0.85em',
                                    backgroundColor: i.estadoIncidente.nombre === 'Resuelto' ? '#d4edda' : '#f8d7da',
                                    color: i.estadoIncidente.nombre === 'Resuelto' ? '#155724' : '#721c24'
                                }}>
                                    {i.estadoIncidente.nombre}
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

export default ReporteIncidentes;
