# MenuDigital Frontend

Frontend Next.js PWA para el sistema de menú digital de restaurantes con Supabase.

## 🚀 Demo

El sistema incluye:
- **Landing Page** - Página de inicio elegante con tema oscuro/dorado
- **Menú Digital** - Vista para clientes vía código QR
- **Panel Admin** - Dashboard completo de administración
- **Dashboard Garzón** - Gestión de mesas y pedidos
- **Panel Cocina** - Vista Kanban de pedidos

## 📁 Estructura

```
src/
├── app/
│   ├── page.js           # Landing page
│   ├── layout.js         # Layout con fuentes
│   ├── globals.css       # Sistema de diseño
│   ├── login/            # Autenticación
│   ├── menu/[tableId]/   # Menú cliente (QR)
│   ├── admin/            # Panel administrador
│   ├── garzon/           # Dashboard garzón
│   └── cocina/           # Panel cocina
├── lib/
│   └── supabase.js       # Cliente Supabase
└── context/
    └── AuthContext.js    # Contexto de autenticación
```

## ⚙️ Configuración

### 1. Variables de Entorno

Crear archivo `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
```

### 2. Configurar Supabase

1. Crear proyecto en [supabase.com](https://supabase.com)
2. Ir a **SQL Editor**
3. Ejecutar el contenido de `supabase-schema.sql`

### 3. Instalación Local

```bash
npm install
npm run dev
```

Acceder a http://localhost:3000

## 🔐 Credenciales Demo

| Rol | Usuario | Contraseña |
|-----|---------|------------|
| Admin | `admin` | `demo123` |
| Garzón | `carlos` | `demo123` |
| Cocina | `chef` | `demo123` |

## 🎨 Sistema de Diseño

El proyecto usa un tema oscuro elegante con acentos dorados:

- **Colores**: Negro `#0a0a0c`, Dorado `#d4a855`
- **Fuentes**: Inter (texto), Playfair Display (títulos)
- **Componentes**: Botones, Cards, Inputs, Badges, Modales

## 📱 PWA

El frontend es instalable como PWA. Incluye:
- `public/manifest.json` - Configuración de la app
- Iconos en `public/icons/`

## 🌐 Deploy en Vercel

1. Conectar repositorio a Vercel
2. Configurar variables de entorno:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Deploy automático

## 📄 Rutas

| Ruta | Descripción |
|------|-------------|
| `/` | Landing page |
| `/login` | Inicio de sesión |
| `/menu/[tableId]` | Menú para clientes |
| `/admin` | Panel de administración |
| `/garzon` | Dashboard del garzón |
| `/cocina` | Panel de cocina |

## 🔄 Flujo de Usuario

### Cliente
1. Escanea QR de la mesa
2. Ve el menú y agrega items al carrito
3. Confirma pedido
4. Espera preparación
5. Solicita cuenta

### Garzón
1. Ve pedidos pendientes
2. Valida o rechaza pedidos
3. Recibe notificación de pedido listo
4. Entrega pedido al cliente

### Cocina
1. Ve cola de pedidos validados
2. Marca pedido como "preparando"
3. Marca pedido como "listo"

### Admin
1. Dashboard con estadísticas
2. Gestión de mesas y asignaciones
3. Gestión de usuarios
4. Vista de pedidos
5. Configuración del menú

## 📦 Dependencias

- **next** - Framework React
- **@supabase/supabase-js** - Cliente Supabase
- **bcryptjs** - Verificación de contraseñas

## 📄 Licencia

MIT
