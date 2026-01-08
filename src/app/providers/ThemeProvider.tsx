import React, { createContext, useState, useLayoutEffect, type ReactNode } from 'react';

// Define los valores posibles para el tema
type Theme = 'light' | 'dark';

// Define la forma de los datos que nuestro contexto proveerá
interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

// Crea el contexto con un valor por defecto.
// La función toggleTheme es una función vacía por defecto.
export const ThemeContext = createContext<ThemeContextType>({
  theme: 'light',
  toggleTheme: () => console.warn('ThemeProvider no está siendo usado'),
});

// Crea el componente ThemeProvider que envolverá nuestra aplicación
export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Estado para almacenar el tema actual.
  // Lee el valor inicial desde localStorage o usa 'light' por defecto.
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem('theme') as Theme) || 'light'
  );

  // Efecto para aplicar la clase del tema al elemento <html> y guardarlo en localStorage
  useLayoutEffect(() => {
    document.documentElement.className = ''; // Limpia clases anteriores
    document.documentElement.classList.add(`${theme}-theme`);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Función para cambiar entre tema claro y oscuro
  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

