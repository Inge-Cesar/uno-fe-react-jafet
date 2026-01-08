import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/providers/AuthProvider';
import { usePermissions } from '../../hooks/usePermissions';
import { RequirePermission } from './RequirePermission';
import './Sidebar.css';
import universityLogo from '../../assets/logo.png';
import {
  FaTachometerAlt,
  FaUserShield,
  FaSignOutAlt,
  FaKey,
  FaClock,
  FaUser,
  FaBook,
  FaBuilding,
  FaBorderAll,
  FaLock,
  FaHistory,
  FaChartBar,
  FaUsers,
  FaDoorOpen,
  FaCalendarAlt,
  FaClipboardList,
  FaExclamationTriangle,
  FaFileAlt,
  FaChevronDown,
  FaChevronUp,
} from 'react-icons/fa';

// Interfaz para items individuales
interface NavItem {
  path: string;
  name: string;
  icon: React.JSX.Element;
  permission: string | null;
}

// Interfaz para grupos de navegación
interface NavGroup {
  id: string;
  name: string;
  icon: React.JSX.Element;
  items?: NavItem[];
  path?: string;
  permission?: string | null;
}

// Estructura jerárquica de navegación
const navGroups: NavGroup[] = [
  // Dashboard - Item directo
  {
    id: 'dashboard',
    name: 'Dashboard',
    icon: <FaTachometerAlt />,
    path: '/dashboard',
    permission: null,
  },
  // Administración de Usuarios
  {
    id: 'admin-usuarios',
    name: 'Administración de Usuarios',
    icon: <FaUsers />,
    items: [
      { path: '/usuarios', name: 'Usuarios', icon: <FaUser />, permission: 'ver_usuarios' },
      { path: '/roles', name: 'Roles', icon: <FaUserShield />, permission: 'ver_roles' },
      { path: '/permisos', name: 'Permisos', icon: <FaKey />, permission: 'ver_permisos' },
    ],
  },
  // Gestión de Espacios
  {
    id: 'gestion-espacios',
    name: 'Gestión de Espacios',
    icon: <FaDoorOpen />,
    items: [
      { path: '/edificios', name: 'Edificios', icon: <FaBuilding />, permission: 'crear_edificio' },
      { path: '/espacios', name: 'Espacios', icon: <FaBorderAll />, permission: 'crear_espacio' },
      { path: '/tipos-espacio', name: 'Tipos de Espacio', icon: <FaBook />, permission: 'crear_tipo_espacio' },
      { path: '/encargados-espacio', name: 'Encargados de Espacio', icon: <FaUser />, permission: 'ver_encargados_espacio' },
    ],
  },
  // Gestión de Horarios
  {
    id: 'gestion-horarios',
    name: 'Gestión de Horarios',
    icon: <FaCalendarAlt />,
    items: [
      { path: '/horarios-espacio', name: 'Horarios', icon: <FaClock />, permission: 'crear_horario_espacio' },
      { path: '/bloqueos-espacio', name: 'Bloqueos de Espacio', icon: <FaLock />, permission: 'crear_bloqueo_espacio' },
    ],
  },
  // Gestión de Reservas
  {
    id: 'gestion-reservas',
    name: 'Gestión de Reservas',
    icon: <FaClipboardList />,
    items: [
      { path: '/reservas', name: 'Reservas', icon: <FaBorderAll />, permission: 'ver_reservas' },
      { path: '/estado-reserva', name: 'Estados de Reserva', icon: <FaBorderAll />, permission: 'ver_estados_reserva' },
    ],
  },
  // Gestión de Incidentes
  {
    id: 'gestion-incidentes',
    name: 'Gestión de Incidentes',
    icon: <FaExclamationTriangle />,
    items: [
      { path: '/incidentes', name: 'Incidentes', icon: <FaBorderAll />, permission: 'ver_incidentes' },
      { path: '/estado-incidente', name: 'Estados de Incidente', icon: <FaBorderAll />, permission: 'ver_estados_incidente' },
    ],
  },
  // Reportes y Auditoría
  {
    id: 'reportes-auditoria',
    name: 'Reportes y Auditoría',
    icon: <FaFileAlt />,
    items: [
      { path: '/reportes', name: 'Reportes', icon: <FaChartBar />, permission: 'ver_reportes' },
      { path: '/auditoria', name: 'Auditoría', icon: <FaHistory />, permission: 'ver_auditoria' },
    ],
  },
];

export const Sidebar: React.FC = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { hasAnyPermission } = usePermissions();
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(groupId)) {
        newSet.delete(groupId);
      } else {
        newSet.add(groupId);
      }
      return newSet;
    });
  };

  const renderNavItem = (item: NavItem, isSubItem: boolean = false) => {
    const linkClassName = ({ isActive }: { isActive: boolean }) =>
      `nav-link ${isSubItem ? 'nav-subitem' : ''} ${isActive ? 'nav-link-active' : ''}`;

    if (!item.permission) {
      return (
        <li key={item.path}>
          <NavLink to={item.path} className={linkClassName}>
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-text">{item.name}</span>
          </NavLink>
        </li>
      );
    }

    return (
      <RequirePermission key={item.path} permission={item.permission}>
        <li>
          <NavLink to={item.path} className={linkClassName}>
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-text">{item.name}</span>
          </NavLink>
        </li>
      </RequirePermission>
    );
  };

  const renderNavGroup = (group: NavGroup) => {
    // Si es un item directo (sin subitems)
    if (group.path) {
      return renderNavItem(
        {
          path: group.path,
          name: group.name,
          icon: group.icon,
          permission: group.permission || null,
        },
        false
      );
    }

    // Si es un grupo con subitems, verificar si el usuario tiene al menos un permiso
    if (group.items && group.items.length > 0) {
      // Obtener todos los permisos requeridos del grupo (excluyendo nulls)
      const requiredPermissions = group.items
        .map((item) => item.permission)
        .filter((permission): permission is string => permission !== null);

      // Si todos los items no requieren permisos (todos son null), mostrar el grupo
      // Si hay permisos requeridos, verificar si el usuario tiene al menos uno
      if (requiredPermissions.length > 0 && !hasAnyPermission(requiredPermissions)) {
        // El usuario no tiene ningún permiso de este grupo, no mostrar nada
        return null;
      }
    }

    // Si es un grupo con subitems y el usuario tiene al menos un permiso
    const isExpanded = expandedGroups.has(group.id);

    return (
      <li key={group.id} className="nav-group">
        <div className="nav-group-header" onClick={() => toggleGroup(group.id)}>
          <span className="nav-icon">{group.icon}</span>
          <span className="nav-text">{group.name}</span>
          <span className="chevron-icon">
            {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
          </span>
        </div>
        <ul className={`nav-group-items ${isExpanded ? 'expanded' : 'collapsed'}`}>
          {group.items?.map((item) => renderNavItem(item, true))}
        </ul>
      </li>
    );
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <img src={universityLogo} alt="Logo Universidad" className="sidebar-logo" />
        <span className="sidebar-title">UNO</span>
      </div>

      <nav className="sidebar-nav">
        <ul>{navGroups.map((group) => renderNavGroup(group))}</ul>
      </nav>

      <div className="sidebar-footer">
        <button onClick={handleLogout} className="logout-button">
          <FaSignOutAlt />
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </aside>
  );
};