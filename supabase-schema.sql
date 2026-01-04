-- ============================================
-- MENUDIGITAL - SCHEMA PARA SUPABASE (PostgreSQL)
-- ============================================

-- Habilitar extensión UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TABLA: users (personal del restaurante)
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'garzon', 'cocina')),
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TABLA: tables (mesas del restaurante)
-- ============================================
CREATE TABLE IF NOT EXISTS tables (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    number INTEGER UNIQUE NOT NULL,
    capacity INTEGER DEFAULT 4,
    status TEXT DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'reserved')),
    assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
    qr_code TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TABLA: categories (categorías del menú)
-- ============================================
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT DEFAULT '🍽️',
    sort_order INTEGER DEFAULT 0,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TABLA: menu_items (platos del menú)
-- ============================================
CREATE TABLE IF NOT EXISTS menu_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    image TEXT,
    available BOOLEAN DEFAULT true,
    featured BOOLEAN DEFAULT false,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TABLA: orders (pedidos)
-- ============================================
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    table_id UUID NOT NULL REFERENCES tables(id),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'validated', 'preparing', 'ready', 'delivered', 'cancelled', 'rejected')),
    notes TEXT,
    total DECIMAL(10, 2) DEFAULT 0,
    bill_requested BOOLEAN DEFAULT false,
    validated_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TABLA: order_items (items de cada pedido)
-- ============================================
CREATE TABLE IF NOT EXISTS order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    menu_item_id UUID NOT NULL REFERENCES menu_items(id),
    quantity INTEGER DEFAULT 1,
    unit_price DECIMAL(10, 2) NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ÍNDICES para mejor rendimiento
-- ============================================
CREATE INDEX IF NOT EXISTS idx_orders_table_id ON orders(table_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_menu_items_category_id ON menu_items(category_id);
CREATE INDEX IF NOT EXISTS idx_tables_assigned_to ON tables(assigned_to);

-- ============================================
-- DATOS DE DEMO
-- ============================================

-- Usuarios demo (password: demo123 hasheado con bcrypt)
INSERT INTO users (id, username, password, name, role) VALUES
    ('00000000-0000-0000-0000-000000000001', 'admin', '$2a$10$XQxBtT1RnU5LABd.bVE.s.Q6ZJxT5xIYlOjhLN8sG8n5k1ZTYJXU2', 'Administrador', 'admin'),
    ('00000000-0000-0000-0000-000000000002', 'carlos', '$2a$10$XQxBtT1RnU5LABd.bVE.s.Q6ZJxT5xIYlOjhLN8sG8n5k1ZTYJXU2', 'Carlos García', 'garzon'),
    ('00000000-0000-0000-0000-000000000003', 'maria', '$2a$10$XQxBtT1RnU5LABd.bVE.s.Q6ZJxT5xIYlOjhLN8sG8n5k1ZTYJXU2', 'María López', 'garzon'),
    ('00000000-0000-0000-0000-000000000004', 'chef', '$2a$10$XQxBtT1RnU5LABd.bVE.s.Q6ZJxT5xIYlOjhLN8sG8n5k1ZTYJXU2', 'Chef Principal', 'cocina')
ON CONFLICT (username) DO NOTHING;

-- Mesas demo
INSERT INTO tables (id, number, capacity, assigned_to) VALUES
    ('00000000-0000-0000-0001-000000000001', 1, 4, '00000000-0000-0000-0000-000000000002'),
    ('00000000-0000-0000-0001-000000000002', 2, 2, '00000000-0000-0000-0000-000000000002'),
    ('00000000-0000-0000-0001-000000000003', 3, 6, '00000000-0000-0000-0000-000000000002'),
    ('00000000-0000-0000-0001-000000000004', 4, 4, '00000000-0000-0000-0000-000000000003'),
    ('00000000-0000-0000-0001-000000000005', 5, 4, '00000000-0000-0000-0000-000000000003'),
    ('00000000-0000-0000-0001-000000000006', 6, 8, '00000000-0000-0000-0000-000000000003')
ON CONFLICT (number) DO NOTHING;

-- Categorías demo
INSERT INTO categories (id, name, description, icon, sort_order) VALUES
    ('00000000-0000-0000-0002-000000000001', 'Entradas', 'Deliciosas entradas para comenzar', '🥗', 1),
    ('00000000-0000-0000-0002-000000000002', 'Platos Fuertes', 'Nuestra selección principal', '🍽️', 2),
    ('00000000-0000-0000-0002-000000000003', 'Pastas', 'Pastas frescas artesanales', '🍝', 3),
    ('00000000-0000-0000-0002-000000000004', 'Postres', 'Dulces tentaciones', '🍰', 4),
    ('00000000-0000-0000-0002-000000000005', 'Bebidas', 'Refrescantes opciones', '🍷', 5)
ON CONFLICT (id) DO NOTHING;

-- Items del menú demo
INSERT INTO menu_items (category_id, name, description, price, image, featured, sort_order) VALUES
    -- Entradas
    ('00000000-0000-0000-0002-000000000001', 'Bruschetta Clásica', 'Pan tostado con tomate fresco, albahaca y aceite de oliva', 8500, '/images/bruschetta.jpg', true, 1),
    ('00000000-0000-0000-0002-000000000001', 'Carpaccio de Res', 'Finas láminas de res con rúcula, parmesano y vinagreta', 12900, '/images/carpaccio.jpg', false, 2),
    ('00000000-0000-0000-0002-000000000001', 'Ensalada César', 'Lechuga romana, crutones, parmesano y aderezo césar', 9800, '/images/cesar.jpg', false, 3),
    ('00000000-0000-0000-0002-000000000001', 'Tabla de Quesos', 'Selección de quesos artesanales con frutos secos', 15900, '/images/quesos.jpg', true, 4),
    -- Platos Fuertes
    ('00000000-0000-0000-0002-000000000002', 'Filete Mignon', 'Corte premium de res a la parrilla con salsa de champiñones', 24900, '/images/filete.jpg', true, 1),
    ('00000000-0000-0000-0002-000000000002', 'Salmón a la Plancha', 'Salmón fresco con vegetales grillados y salsa de eneldo', 21900, '/images/salmon.jpg', true, 2),
    ('00000000-0000-0000-0002-000000000002', 'Pollo al Horno', 'Pollo marinado con hierbas finas y papas rústicas', 16900, '/images/pollo.jpg', false, 3),
    ('00000000-0000-0000-0002-000000000002', 'Costillas BBQ', 'Costillas de cerdo glaseadas con salsa barbecue casera', 19900, '/images/costillas.jpg', false, 4),
    -- Pastas
    ('00000000-0000-0000-0002-000000000003', 'Spaghetti Carbonara', 'Pasta con panceta, huevo, parmesano y pimienta negra', 14900, '/images/carbonara.jpg', true, 1),
    ('00000000-0000-0000-0002-000000000003', 'Ravioles de Ricotta', 'Ravioles caseros con salsa de tomate y albahaca', 15900, '/images/ravioles.jpg', false, 2),
    ('00000000-0000-0000-0002-000000000003', 'Fettuccine Alfredo', 'Pasta con cremosa salsa de queso parmesano', 13900, '/images/alfredo.jpg', false, 3),
    -- Postres
    ('00000000-0000-0000-0002-000000000004', 'Tiramisú', 'Clásico postre italiano con mascarpone y café', 7900, '/images/tiramisu.jpg', true, 1),
    ('00000000-0000-0000-0002-000000000004', 'Cheesecake', 'Tarta de queso con coulis de frutos rojos', 7500, '/images/cheesecake.jpg', false, 2),
    ('00000000-0000-0000-0002-000000000004', 'Brownie con Helado', 'Brownie tibio con helado de vainilla', 6900, '/images/brownie.jpg', false, 3),
    -- Bebidas
    ('00000000-0000-0000-0002-000000000005', 'Limonada Natural', 'Limonada fresca con menta', 3500, '/images/limonada.jpg', false, 1),
    ('00000000-0000-0000-0002-000000000005', 'Copa de Vino Tinto', 'Vino de la casa, Cabernet Sauvignon', 5900, '/images/vino-tinto.jpg', false, 2),
    ('00000000-0000-0000-0002-000000000005', 'Copa de Vino Blanco', 'Vino de la casa, Sauvignon Blanc', 5900, '/images/vino-blanco.jpg', false, 3),
    ('00000000-0000-0000-0002-000000000005', 'Café Expresso', 'Café de especialidad', 2900, '/images/cafe.jpg', false, 4);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Habilitar RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Políticas para categorías y menú (lectura pública)
CREATE POLICY "Menu público" ON categories FOR SELECT USING (true);
CREATE POLICY "Items públicos" ON menu_items FOR SELECT USING (true);

-- Políticas para tablas (lectura autenticada)
CREATE POLICY "Tables para auth" ON tables FOR SELECT USING (true);
CREATE POLICY "Orders para auth" ON orders FOR SELECT USING (true);
CREATE POLICY "Order items para auth" ON order_items FOR SELECT USING (true);

-- Políticas para insertar (permitir a todos para demo)
CREATE POLICY "Insert orders" ON orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Insert order items" ON order_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Update orders" ON orders FOR UPDATE USING (true);
