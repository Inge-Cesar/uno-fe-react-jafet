# Guía de Integración de Permisos

Este documento explica cómo integrar la validación de permisos en las vistas del sistema.

## Componentes Disponibles

### 1. `RequirePermission`
Componente para mostrar/ocultar elementos según permisos.

**Uso básico:**
```tsx
import { RequirePermission } from '../../shared/components/RequirePermission';

<RequirePermission permission="crear_usuario">
  <button onClick={handleCreate}>Crear Usuario</button>
</RequirePermission>
```

**Con múltiples permisos (cualquiera):**
```tsx
<RequirePermission permission={['aprobar_reserva', 'rechazar_reserva']}>
  <div>Acciones de reserva</div>
</RequirePermission>
```

**Con múltiples permisos (todos requeridos):**
```tsx
<RequirePermission permission={['ver_reservas', 'editar_reserva']} requireAll>
  <div>Panel completo</div>
</RequirePermission>
```

**Con contenido alternativo:**
```tsx
<RequirePermission 
  permission="eliminar_usuario" 
  fallback={<p>No tienes permiso para eliminar</p>}
>
  <button onClick={handleDelete}>Eliminar</button>
</RequirePermission>
```

### 2. `ProtectedRouteWithPermission`
Componente para proteger rutas completas.

**Uso:**
```tsx
import { ProtectedRouteWithPermission } from './shared/components/ProtectedRouteWithPermission';

<Route
  path="/usuarios"
  element={
    <ProtectedRouteWithPermission permission="ver_usuarios">
      <UsuariosPage />
    </ProtectedRouteWithPermission>
  }
/>
```

### 3. Hook `usePermissions`
Hook para verificar permisos programáticamente.

**Uso:**
```tsx
import { usePermissions } from '../../hooks/usePermissions';

const { hasPermission, hasAnyPermission, hasAllPermissions, isAdmin } = usePermissions();

if (hasPermission('crear_reserva')) {
  // hacer algo
}

if (hasAnyPermission(['aprobar_reserva', 'rechazar_reserva'])) {
  // hacer algo
}

if (isAdmin()) {
  // hacer algo solo para admin
}
```

## Ejemplos de Integración por Módulo

### Reservas

**Ocultar botones según permisos:**
```tsx
import { RequirePermission } from '../../shared/components/RequirePermission';

// En las columnas de la tabla
{
  header: 'Acciones',
  cell: (item) => (
    <div className="action-buttons">
      <RequirePermission permission="ver_detalle_reserva">
        <button onClick={() => handleOpenDetailModal(item)}>
          <FaEye />
        </button>
      </RequirePermission>
      
      {item.estadoReserva.nombre.toLowerCase() === 'pendiente' && (
        <>
          <RequirePermission permission="aprobar_reserva">
            <button onClick={() => handleApprove(item.id)}>
              <FaCheck />
            </button>
          </RequirePermission>
          
          <RequirePermission permission="rechazar_reserva">
            <button onClick={() => handleReject(item.id)}>
              <FaTimes />
            </button>
          </RequirePermission>
        </>
      )}
      
      <RequirePermission permission="cancelar_reserva">
        <button onClick={() => handleCancel(item.id)}>
          <FaBan />
        </button>
      </RequirePermission>
    </div>
  ),
}
```

**Ocultar botón de crear:**
```tsx
<RequirePermission permission="crear_reserva">
  <button onClick={handleOpenModal} className="btn btn-primary">
    Solicitar Reserva
  </button>
</RequirePermission>
```

### Usuarios

**Ocultar acciones CRUD:**
```tsx
<RequirePermission permission="crear_usuario">
  <button onClick={() => handleOpenModal()} className="btn btn-primary">
    Crear Usuario
  </button>
</RequirePermission>

// En las columnas
{
  header: 'Acciones',
  cell: (item) => (
    <div className="action-buttons">
      <RequirePermission permission="editar_usuario">
        <button onClick={() => handleOpenModal(item)}>
          <FaEdit />
        </button>
      </RequirePermission>
      
      <RequirePermission permission="eliminar_usuario">
        <button onClick={() => handleDelete(item.id)}>
          <FaTrash />
        </button>
      </RequirePermission>
    </div>
  ),
}
```

### Permisos

**Solo admin puede gestionar permisos:**
```tsx
<RequirePermission permission="crear_permiso">
  <button onClick={() => handleOpenModal()} className="btn btn-primary">
    Añadir Nuevo Permiso
  </button>
</RequirePermission>

// En las columnas
{
  header: 'Acciones',
  cell: (permiso) => (
    <div className="action-buttons">
      <RequirePermission permission="editar_permiso">
        <button onClick={() => handleOpenModal(permiso)}>
          <FaEdit />
        </button>
      </RequirePermission>
      
      <RequirePermission permission="eliminar_permiso">
        <button onClick={() => handleDelete(permiso.id)}>
          <FaTrash />
        </button>
      </RequirePermission>
    </div>
  ),
}
```

### Roles

**Asignar permisos solo con permiso específico:**
```tsx
{
  header: 'Acciones',
  cell: (rol) => (
    <div className="action-buttons">
      <RequirePermission permission="editar_rol">
        <button onClick={() => handleOpenModal(rol)}>
          <FaEdit />
        </button>
      </RequirePermission>
      
      <RequirePermission permission="asignar_permisos_rol">
        <button onClick={() => navigate(`/asignar-permisos/${rol.id}`)}>
          Asignar Permisos
        </button>
      </RequirePermission>
      
      <RequirePermission permission="eliminar_rol">
        <button onClick={() => handleDelete(rol.id)}>
          <FaTrash />
        </button>
      </RequirePermission>
    </div>
  ),
}
```

## Lista de Permisos por Módulo

### Dashboard
- `ver_dashboard`

### Roles
- `ver_roles`
- `crear_rol`
- `editar_rol`
- `eliminar_rol`
- `asignar_permisos_rol`

### Permisos
- `ver_permisos`
- `crear_permiso`
- `editar_permiso`
- `eliminar_permiso`

### Usuarios
- `ver_usuarios`
- `crear_usuario`
- `editar_usuario`
- `eliminar_usuario`

### Tipos de Espacio
- `ver_tipos_espacio`
- `crear_tipo_espacio`
- `editar_tipo_espacio`
- `eliminar_tipo_espacio`

### Edificios
- `ver_edificios`
- `crear_edificio`
- `editar_edificio`
- `eliminar_edificio`

### Espacios
- `ver_espacios`
- `crear_espacio`
- `editar_espacio`
- `eliminar_espacio`

### Horarios de Espacio
- `ver_horarios_espacio`
- `crear_horario_espacio`
- `editar_horario_espacio`
- `eliminar_horario_espacio`

### Bloqueos de Espacio
- `ver_bloqueos_espacio`
- `crear_bloqueo_espacio`
- `editar_bloqueo_espacio`
- `eliminar_bloqueo_espacio`

### Encargados de Espacio
- `ver_encargados_espacio`
- `asignar_encargado_espacio`
- `revocar_encargado_espacio`

### Estados de Reserva
- `ver_estados_reserva`
- `crear_estado_reserva`
- `editar_estado_reserva`
- `eliminar_estado_reserva`

### Reservas
- `ver_reservas`
- `crear_reserva`
- `ver_detalle_reserva`
- `aprobar_reserva`
- `rechazar_reserva`
- `cancelar_reserva`

## Notas Importantes

1. **Backend debe devolver permisos**: Asegúrate de que el backend incluya los permisos del rol en la query `me`. La query ya está actualizada en el frontend.

2. **Permisos en minúsculas**: Los códigos de permisos se comparan en minúsculas, así que puedes usar cualquier formato.

3. **Fallback por defecto**: Si no se especifica `fallback`, el componente no renderiza nada cuando no hay permiso.

4. **Rutas protegidas**: Las rutas ya están protegidas con `ProtectedRouteWithPermission` en `App.tsx`.

5. **Verificación en backend**: La validación de permisos en el frontend es solo para UX. El backend debe validar siempre los permisos para seguridad.

