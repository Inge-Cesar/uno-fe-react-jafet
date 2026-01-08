import React, { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { GET_REPORTE_OCUPACION } from '../../../graphql/queries/reporte.query';
import { GET_ALL_ESPACIOS } from '../../../graphql/queries/espacio.query';
import { GET_ESPACIOS_BY_ENCARGADO } from '../../../graphql/queries/encargado_espacio.query';
import { GET_ALL_TIPOS_ESPACIO } from '../../../graphql/queries/tipo_espacio.query';
import type { ReporteOcupacionResponse, ReporteOcupacion as ReporteOcupacionType } from '../../../types/reporte.types';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Swal from 'sweetalert2';
import logoUno from '../../../assets/logo_uno.png';
import { useAuth } from '../../../app/providers/AuthProvider';

const ITEMS_PER_PAGE = 20;

const ReporteOcupacion: React.FC = () => {
    const { user } = useAuth();
    const isEncargado = user?.rol?.nombre === 'Encargado';

    const [startDate, setStartDate] = useState('2024-01-01');
    const [endDate, setEndDate] = useState('2025-12-31');
    const [selectedEspacioId, setSelectedEspacioId] = useState<string>('');
    const [selectedTipoEspacioId, setSelectedTipoEspacioId] = useState<string>('');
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

    const { data: dataTipos } = useQuery<{ allTiposEspacio: any[] }>(GET_ALL_TIPOS_ESPACIO);

    const { data, loading, error, refetch } = useQuery<ReporteOcupacionResponse>(GET_REPORTE_OCUPACION, {
        variables: {
            startDate,
            endDate,
            espacioId: selectedEspacioId || undefined,
            tipoEspacioId: selectedTipoEspacioId || undefined
        },
        fetchPolicy: 'network-only'
    });

    const handleSearch = () => {
        setCurrentPage(1);
        refetch({
            startDate,
            endDate,
            espacioId: selectedEspacioId || undefined,
            tipoEspacioId: selectedTipoEspacioId || undefined
        });
    };

    const exportToExcel = () => {
        if (!data?.reporteOcupacionEspacios || data.reporteOcupacionEspacios.length === 0) {
            Swal.fire('Info', 'No hay datos para exportar', 'info');
            return;
        }

        const ws = XLSX.utils.json_to_sheet(data.reporteOcupacionEspacios.map((r: ReporteOcupacionType) => ({
            Nombre: r.nombre,
            Ubicacion: r.ubicacion,
            TotalReservas: r.totalReservas
        })));

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Ocupacion");
        XLSX.writeFile(wb, "Reporte_Ocupacion.xlsx");
    };

    const exportToPDF = () => {
        if (!data?.reporteOcupacionEspacios || data.reporteOcupacionEspacios.length === 0) {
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
        doc.text("Reporte de Ocupación por Espacio", 195, 20, { align: 'right' });

        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`Generado: ${new Date().toLocaleDateString('es-ES')}`, 195, 28, { align: 'right' });
        doc.text(`Rango: ${startDate} - ${endDate}`, 195, 34, { align: 'right' });

        autoTable(doc, {
            head: [['Nombre', 'Ubicación', 'Total Reservas']],
            body: data.reporteOcupacionEspacios.map((r: ReporteOcupacionType) => [
                r.nombre,
                r.ubicacion,
                r.totalReservas
            ]),
            startY: 50,
            theme: 'grid',
            headStyles: { fillColor: [75, 192, 192] }, // Teal header
            styles: { fontSize: 10, cellPadding: 4 },
            alternateRowStyles: { fillColor: [245, 245, 245] }
        });

        doc.save("Reporte_Ocupacion.pdf");
    };

    // Pagination Logic
    const fullData = data?.reporteOcupacionEspacios || [];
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
            <h2>Reporte de Ocupación de Espacios</h2>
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
                    <label>Tipo</label>
                    <select
                        value={selectedTipoEspacioId}
                        onChange={(e) => setSelectedTipoEspacioId(e.target.value)}
                    >
                        <option value="">Todos</option>
                        {dataTipos?.allTiposEspacio?.map((tipo: any) => (
                            <option key={tipo.id} value={tipo.id}>
                                {tipo.nombre}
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
                        <th>Nombre del Espacio</th>
                        <th>Ubicación</th>
                        <th>Total de Reservas</th>
                    </tr>
                </thead>
                <tbody>
                    {paginatedData.map((r: ReporteOcupacionType) => (
                        <tr key={r.id}>
                            <td>{r.nombre}</td>
                            <td>{r.ubicacion}</td>
                            <td>{r.totalReservas}</td>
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

export default ReporteOcupacion;
