import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ApolloProvider } from './app/providers/ApolloProvider';
import { ThemeProvider } from './app/providers/ThemeProvider';
import { AuthProvider } from './app/providers/AuthProvider';
import { LoginPage } from './views/auth/login';

import { ProtectedRouteWithPermission } from './shared/components/ProtectedRouteWithPermission';
import { DashboardPage } from './views/dashboard/dashboard';
import { RolesPage } from './views/roles/rol';
import { PermisosPage } from './views/permisos/permiso';
import { AsignarPermisosPage } from './views/roles/AsignarPermisosPage';
import { UsuariosPage } from './views/usuarios/usuario';
import { TiposEspacioPage } from './views/tipo_espacios/tipo_espacio';
import { EdificiosPage } from './views/edificios/edificios';
import { EspaciosPage } from './views/espacios/espacio';
import { HorariosEspacioPage } from './views/espacios/horario_espacio';
import { BloqueosEspacioPage } from './views/espacios/bloqueo_espacio';
import { EncargadoEspacioPage } from './views/espacios/encargado_espacio';
import { EstadoReservaPage } from './views/reservas/estado_reserva';
import './styles/global.css';
import { ReservaPage } from './views/reservas/reserva';
import { EstadoIncidentePage } from './views/incidentes/estado_incidente';
import { IncidentePage } from './views/incidentes/incidente';
import { AuditoriaPage } from './views/auditoria/auditoria';
import ReporteView from './views/reportes/reporte';


function App() {
  return (
    <ApolloProvider>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Ruta Pública: Login */}
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="/login" element={<LoginPage />} />

              {/* Ruta Protegida para el Dashboard - Accesible solo con autenticación */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRouteWithPermission>
                    <DashboardPage />
                  </ProtectedRouteWithPermission>
                }
              />
              <Route
                path="/usuarios"
                element={
                  <ProtectedRouteWithPermission permission="ver_usuarios">
                    <UsuariosPage />
                  </ProtectedRouteWithPermission>
                }
              />
              <Route
                path="/asignar-permisos/:rolId"
                element={
                  <ProtectedRouteWithPermission permission="asignar_permisos_rol">
                    <AsignarPermisosPage />
                  </ProtectedRouteWithPermission>
                }
              />
              <Route
                path="/roles"
                element={
                  <ProtectedRouteWithPermission permission="ver_roles">
                    <RolesPage />
                  </ProtectedRouteWithPermission>
                }
              />
              <Route
                path="/permisos"
                element={
                  <ProtectedRouteWithPermission permission="ver_permisos">
                    <PermisosPage />
                  </ProtectedRouteWithPermission>
                }
              />

              <Route
                path="/tipos-espacio"
                element={
                  <ProtectedRouteWithPermission permission="ver_tipos_espacio">
                    <TiposEspacioPage />
                  </ProtectedRouteWithPermission>
                }
              />

              <Route
                path="/edificios"
                element={
                  <ProtectedRouteWithPermission permission="ver_edificios">
                    <EdificiosPage />
                  </ProtectedRouteWithPermission>
                }
              />

              <Route
                path="/espacios"
                element={
                  <ProtectedRouteWithPermission permission="ver_espacios">
                    <EspaciosPage />
                  </ProtectedRouteWithPermission>
                }
              />

              <Route
                path="/horarios-espacio"
                element={
                  <ProtectedRouteWithPermission permission="ver_horarios_espacio">
                    <HorariosEspacioPage />
                  </ProtectedRouteWithPermission>
                }
              />

              <Route
                path="/bloqueos-espacio"
                element={
                  <ProtectedRouteWithPermission permission="ver_bloqueos_espacio">
                    <BloqueosEspacioPage />
                  </ProtectedRouteWithPermission>
                }
              />

              <Route
                path="/encargados-espacio"
                element={
                  <ProtectedRouteWithPermission permission="ver_encargados_espacio">
                    <EncargadoEspacioPage />
                  </ProtectedRouteWithPermission>
                }
              />

              <Route
                path="/estado-reserva"
                element={
                  <ProtectedRouteWithPermission permission="ver_estados_reserva">
                    <EstadoReservaPage />
                  </ProtectedRouteWithPermission>
                }
              />

              <Route
                path="/reservas"
                element={
                  <ProtectedRouteWithPermission permission="ver_reservas">
                    <ReservaPage />
                  </ProtectedRouteWithPermission>
                }
              />

              <Route
                path="/estado-incidente"
                element={
                  <ProtectedRouteWithPermission permission="ver_estados_incidente">
                    <EstadoIncidentePage />
                  </ProtectedRouteWithPermission>
                }
              />

              <Route
                path="/incidentes"
                element={
                  <ProtectedRouteWithPermission permission="ver_incidentes">
                    <IncidentePage />
                  </ProtectedRouteWithPermission>
                }
              />

              <Route
                path="/auditoria"
                element={
                  <ProtectedRouteWithPermission permission="ver_auditoria">
                    <AuditoriaPage />
                  </ProtectedRouteWithPermission>
                }
              />

              <Route
                path="/reportes"
                element={
                  <ProtectedRouteWithPermission permission="ver_reportes">
                    <ReporteView />
                  </ProtectedRouteWithPermission>
                }
              />




              {/* Redirección para cualquier otra ruta no encontrada */}
              <Route path="*" element={<Navigate to="/dashboard" />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </ApolloProvider>
  );
}

export default App;
