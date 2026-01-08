import { type ReactNode, useState } from 'react';
import './Tabla.css';

export interface Column<T extends {}> {
  header: string;
  accessor?: keyof T;
  cell?: (row: T, index: number) => ReactNode; // <-- AQUI agregamos index
}

interface TablaProps<T extends {}> {
  columns: Column<T>[];
  data: T[];
  itemsPerPage?: number;
}

export const Tabla = <T extends {}>({ columns, data, itemsPerPage = 10 }: TablaProps<T>) => {
  const [currentPage, setCurrentPage] = useState(1);

  // Reset page if data length changes drastically (simple heuristic)
  // Or just rely on valid slicing. Let's start with standard state.
  // Better: Ensure page is valid during render
  const totalPages = Math.ceil(data.length / itemsPerPage);

  // Ajuste seguro de página (si data cambia y nos deja fuera de rango)
  const safePage = Math.min(Math.max(1, currentPage), Math.max(1, totalPages));
  if (safePage !== currentPage && totalPages > 0) {
    // Side-effect en render es riesgo, pero para navegación simple a veces se acepta. 
    // Mejor usamos useEffect si queremos ser puristas, o simplemente usamos safePage para calcular slice.
    // Usaremos safePage para cálculo.
  }

  const startIndex = (safePage - 1) * itemsPerPage;
  const currentData = data.slice(startIndex, startIndex + itemsPerPage);

  const goToPage = (page: number) => setCurrentPage(page);

  return (
    <div className="table-container">
      <table className="table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.header}>{column.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {currentData.length > 0 ? (
            currentData.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {columns.map((column, colIndex) => {
                  const cellContent = column.cell
                    ? column.cell(row, rowIndex)
                    : column.accessor
                      ? String(row[column.accessor] ?? '')
                      : null;

                  return <td key={colIndex}>{cellContent}</td>;
                })}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length} className="no-data-cell">
                No hay datos para mostrar
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="pagination-controls">
          <button
            className="pagination-btn"
            onClick={() => goToPage(safePage - 1)}
            disabled={safePage === 1}
          >
            Anterior
          </button>
          <span className="pagination-info">
            Página {safePage} de {totalPages}
          </span>
          <button
            className="pagination-btn"
            onClick={() => goToPage(safePage + 1)}
            disabled={safePage === totalPages}
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
};
