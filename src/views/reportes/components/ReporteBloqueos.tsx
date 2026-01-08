import React, { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { GET_REPORTE_BLOQUEOS } from '../../../graphql/queries/reporte.query';
import { GET_ALL_ESPACIOS } from '../../../graphql/queries/espacio.query';
import { GET_ESPACIOS_BY_ENCARGADO } from '../../../graphql/queries/encargado_espacio.query';
import type { ReporteBloqueosResponse, ReporteBloqueo } from '../../../types/reporte.types';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Swal from 'sweetalert2';
import logoUno from '../../../assets/logo_uno.png';
import { useAuth } from '../../../app/providers/AuthProvider';

const ITEMS_PER_PAGE = 20;

const ReporteBloqueos: React.FC = () => {
    const { user } = useAuth();
    const isEncargado = user?.rol?.nombre === 'Encargado';

    // Default wide range
    const [startDate, setStartDate] = useState('2024-01-01');
    const [endDate, setEndDate] = useState('2025-12-31');
    const [selectedEspacioId, setSelectedEspacioId] = useState<string>('');
    const [selectedTipoBloqueo, setSelectedTipoBloqueo] = useState<string>('');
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

    const { data, loading, error, refetch } = useQuery<ReporteBloqueosResponse>(GET_REPORTE_BLOQUEOS, {
        variables: {
            startDate,
            endDate,
            espacioId: selectedEspacioId || undefined,
            tipoBloqueo: selectedTipoBloqueo || undefined
        },
        fetchPolicy: 'network-only'
    });

    const handleSearch = () => {
        setCurrentPage(1);
        refetch({
            startDate,
            endDate,
            espacioId: selectedEspacioId || undefined,
            tipoBloqueo: selectedTipoBloqueo || undefined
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
        if (!data?.reporteBloqueos || data.reporteBloqueos.length === 0) {
            Swal.fire('Info', 'No hay datos para exportar', 'info');
            return;
        }

        const ws = XLSX.utils.json_to_sheet(data.reporteBloqueos.map((b: ReporteBloqueo) => ({
            Espacio: b.espacio.nombre,
            Inicio: b.fechaInicioFormateada || formatDate(b.fechaInicio),
            Fin: b.fechaFinFormateada || formatDate(b.fechaFin),
            Motivo: b.motivo,
            Tipo: b.tipoBloqueo,
            Activo: b.activo ? 'Sí' : 'No',
            CreadoPor: b.creadoPor?.nombre || 'N/A'
        })));

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Bloqueos");
        XLSX.writeFile(wb, "Reporte_Bloqueos.xlsx");
    };

    const exportToPDF = () => {
        if (!data?.reporteBloqueos || data.reporteBloqueos.length === 0) {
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
        doc.text("Reporte de Bloqueos", 195, 20, { align: 'right' });

        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`Generado: ${new Date().toLocaleDateString('es-ES')}`, 195, 28, { align: 'right' });
        doc.text(`Rango: ${startDate} - ${endDate}`, 195, 34, { align: 'right' });

        autoTable(doc, {
            head: [['Espacio', 'Inicio', 'Fin', 'Motivo', 'Tipo', 'Activo', 'Creado Por']],
            body: data.reporteBloqueos.map((b: ReporteBloqueo) => [
                b.espacio.nombre,
                b.fechaInicioFormateada || formatDate(b.fechaInicio),
                b.fechaFinFormateada || formatDate(b.fechaFin),
                b.motivo,
                b.tipoBloqueo,
                b.activo ? 'Sí' : 'No',
                b.creadoPor?.nombre || 'N/A'
            ]),
            startY: 50,
            theme: 'grid',
            headStyles: { fillColor: [255, 193, 7] }, // Yellow/Orange header for Warning/Blocking
            styles: { fontSize: 9, cellPadding: 3 },
            alternateRowStyles: { fillColor: [245, 245, 245] }
        });

        doc.save("Reporte_Bloqueos.pdf");
    };

    // Pagination Logic
    const fullData = data?.reporteBloqueos || [];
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
            <h2>Reporte de Bloqueos</h2>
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
                    Tipo Bloqueo:
                    <select value={selectedTipoBloqueo} onChange={e => setSelectedTipoBloqueo(e.target.value)}>
                        <option value="">Todos</option>
                        <option value="Mantenimiento">Mantenimiento</option>
                        <option value="Evento">Evento</option>
                        <option value="Limpieza">Limpieza</option>
                        <option value="Otro">Otro</option>
                    </select>
                </label>

                <button onClick={handleSearch}>Filtrar</button>
            </div>

            <div className="actions">
                <button onClick={exportToExcel} className="btn-export excel">Exportar Excel</button>
                <button onClick={exportToPDF} className="btn-export pdf">Exportar PDF</button>
            </div>

            <table className="report-table">
                <thead>
                    <tr>
                        <th>Espacio</th>
                        <th>Inicio</th>
                        <th>Fin</th>
                        <th>Motivo</th>
                        <th>Tipo</th>
                        <th>Activo</th>
                        <th>Creado Por</th>
                    </tr>
                </thead>
                <tbody>
                    {paginatedData.map((b: ReporteBloqueo) => (
                        <tr key={b.id}>
                            <td>{b.espacio.nombre}</td>
                            <td>{b.fechaInicioFormateada || formatDate(b.fechaInicio)}</td>
                            <td>{b.fechaFinFormateada || formatDate(b.fechaFin)}</td>
                            <td>{b.motivo}</td>
                            <td>{b.tipoBloqueo}</td>
                            <td>
                                <span style={{
                                    padding: '4px 8px',
                                    borderRadius: '12px',
                                    fontSize: '0.85em',
                                    backgroundColor: b.activo ? '#d4edda' : '#e2e3e5',
                                    color: b.activo ? '#155724' : '#383d41'
                                }}>
                                    {b.activo ? 'Sí' : 'No'}
                                </span>
                            </td>
                            <td>{b.creadoPor?.nombre || '-'}</td>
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

export default ReporteBloqueos;
