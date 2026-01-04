"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import supabase from "@/lib/supabase";

export default function AdminDashboard() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [activeTab, setActiveTab] = useState("dashboard");
    const [tables, setTables] = useState([]);
    const [users, setUsers] = useState([]);
    const [orders, setOrders] = useState([]);
    const [menu, setMenu] = useState([]);
    const [loading, setLoading] = useState(true);

    // Form states
    const [showUserForm, setShowUserForm] = useState(false);
    const [showTableForm, setShowTableForm] = useState(false);
    const [newUser, setNewUser] = useState({ username: "", password: "", name: "", role: "garzon" });
    const [newTable, setNewTable] = useState({ number: "", capacity: 4 });

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = () => {
        const userData = localStorage.getItem("user");

        if (!userData) {
            router.push("/login");
            return;
        }

        const parsedUser = JSON.parse(userData);
        if (parsedUser.role !== "admin") {
            router.push("/login");
            return;
        }

        setUser(parsedUser);
        fetchAllData();
    };

    const fetchAllData = async () => {
        try {
            // Fetch tables
            const { data: tablesData } = await supabase
                .from("tables")
                .select("*")
                .order("number");

            // Fetch users
            const { data: usersData } = await supabase
                .from("users")
                .select("*")
                .order("name");

            // Fetch orders
            const { data: ordersData } = await supabase
                .from("orders")
                .select(`
          *,
          tables!inner(number),
          order_items(*, menu_items(name))
        `)
                .order("created_at", { ascending: false })
                .limit(50);

            // Fetch menu
            const { data: categoriesData } = await supabase
                .from("categories")
                .select("*")
                .eq("active", true)
                .order("sort_order");

            const { data: itemsData } = await supabase
                .from("menu_items")
                .select("*")
                .order("sort_order");

            const menuWithItems = categoriesData?.map(cat => ({
                ...cat,
                items: itemsData?.filter(item => item.category_id === cat.id) || []
            })) || [];

            const formattedOrders = ordersData?.map(order => ({
                ...order,
                table_number: order.tables?.number,
                items: order.order_items?.map(oi => ({
                    quantity: oi.quantity,
                    item_name: oi.menu_items?.name
                }))
            })) || [];

            setTables(tablesData || []);
            setUsers(usersData || []);
            setOrders(formattedOrders);
            setMenu(menuWithItems);
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };

    const createUser = async (e) => {
        e.preventDefault();
        try {
            const bcryptjs = (await import('bcryptjs')).default;
            const hashedPassword = await bcryptjs.hash(newUser.password, 10);

            const { error } = await supabase
                .from("users")
                .insert({
                    username: newUser.username,
                    password: hashedPassword,
                    name: newUser.name,
                    role: newUser.role
                });

            if (error) throw error;

            setShowUserForm(false);
            setNewUser({ username: "", password: "", name: "", role: "garzon" });
            fetchAllData();
        } catch (error) {
            console.error("Error creating user:", error);
        }
    };

    const deleteUser = async (userId) => {
        if (!confirm("¿Eliminar este usuario?")) return;
        try {
            const { error } = await supabase
                .from("users")
                .delete()
                .eq("id", userId);

            if (error) throw error;
            fetchAllData();
        } catch (error) {
            console.error("Error deleting user:", error);
        }
    };

    const createTable = async (e) => {
        e.preventDefault();
        try {
            const { error } = await supabase
                .from("tables")
                .insert({
                    number: newTable.number,
                    capacity: newTable.capacity
                });

            if (error) throw error;

            setShowTableForm(false);
            setNewTable({ number: "", capacity: 4 });
            fetchAllData();
        } catch (error) {
            console.error("Error creating table:", error);
        }
    };

    const assignTable = async (tableId, userId) => {
        try {
            const { error } = await supabase
                .from("tables")
                .update({ assigned_to: userId || null })
                .eq("id", tableId);

            if (error) throw error;
            fetchAllData();
        } catch (error) {
            console.error("Error assigning table:", error);
        }
    };

    const deleteTable = async (tableId) => {
        if (!confirm("¿Eliminar esta mesa?")) return;
        try {
            const { error } = await supabase
                .from("tables")
                .delete()
                .eq("id", tableId);

            if (error) throw error;
            fetchAllData();
        } catch (error) {
            console.error("Error deleting table:", error);
        }
    };

    const logout = () => {
        localStorage.removeItem("user");
        router.push("/login");
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat("es-CL", {
            style: "currency",
            currency: "CLP",
        }).format(price);
    };

    const garzones = users.filter(u => u.role === "garzon");
    const todayOrders = orders.filter(o => {
        const today = new Date().toDateString();
        return new Date(o.created_at).toDateString() === today;
    });
    const todayTotal = todayOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);

    if (loading) {
        return (
            <div className="loading-screen">
                <div className="loading-spinner"></div>
                <p>Cargando...</p>
            </div>
        );
    }

    return (
        <main className="admin-dashboard">
            {/* Sidebar */}
            <aside className="sidebar">
                <div className="sidebar-header">
                    <span className="logo-icon">🍽️</span>
                    <span className="logo-text">Menu<span className="text-gold">Digital</span></span>
                </div>

                <nav className="sidebar-nav">
                    <button
                        className={`nav-item ${activeTab === "dashboard" ? "active" : ""}`}
                        onClick={() => setActiveTab("dashboard")}
                    >
                        📊 Dashboard
                    </button>
                    <button
                        className={`nav-item ${activeTab === "tables" ? "active" : ""}`}
                        onClick={() => setActiveTab("tables")}
                    >
                        🪑 Mesas
                    </button>
                    <button
                        className={`nav-item ${activeTab === "users" ? "active" : ""}`}
                        onClick={() => setActiveTab("users")}
                    >
                        👥 Usuarios
                    </button>
                    <button
                        className={`nav-item ${activeTab === "orders" ? "active" : ""}`}
                        onClick={() => setActiveTab("orders")}
                    >
                        📋 Pedidos
                    </button>
                    <button
                        className={`nav-item ${activeTab === "menu" ? "active" : ""}`}
                        onClick={() => setActiveTab("menu")}
                    >
                        🍽️ Menú
                    </button>
                </nav>

                <div className="sidebar-footer">
                    <div className="user-info">
                        <span>👔</span>
                        <span>{user?.name}</span>
                    </div>
                    <button className="btn btn-ghost btn-sm" onClick={logout}>
                        Salir
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="main-content">
                {/* Dashboard */}
                {activeTab === "dashboard" && (
                    <div className="dashboard-view">
                        <h1>Dashboard</h1>

                        <div className="stats-grid">
                            <div className="stat-card card">
                                <span className="stat-icon">🪑</span>
                                <div className="stat-info">
                                    <span className="stat-value">{tables.length}</span>
                                    <span className="stat-label">Mesas</span>
                                </div>
                            </div>
                            <div className="stat-card card">
                                <span className="stat-icon">👥</span>
                                <div className="stat-info">
                                    <span className="stat-value">{users.length}</span>
                                    <span className="stat-label">Usuarios</span>
                                </div>
                            </div>
                            <div className="stat-card card">
                                <span className="stat-icon">📋</span>
                                <div className="stat-info">
                                    <span className="stat-value">{todayOrders.length}</span>
                                    <span className="stat-label">Pedidos Hoy</span>
                                </div>
                            </div>
                            <div className="stat-card card">
                                <span className="stat-icon">💰</span>
                                <div className="stat-info">
                                    <span className="stat-value">{formatPrice(todayTotal)}</span>
                                    <span className="stat-label">Ventas Hoy</span>
                                </div>
                            </div>
                        </div>

                        <div className="recent-section">
                            <h2>Últimos Pedidos</h2>
                            <div className="recent-orders">
                                {orders.slice(0, 5).map((order) => (
                                    <div key={order.id} className="order-row card">
                                        <span>Mesa {order.table_number}</span>
                                        <span className={`badge badge-${order.status}`}>{order.status}</span>
                                        <span className="text-gold">{formatPrice(order.total)}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Tables */}
                {activeTab === "tables" && (
                    <div className="tables-view">
                        <div className="view-header">
                            <h1>Gestión de Mesas</h1>
                            <button className="btn btn-primary" onClick={() => setShowTableForm(true)}>
                                + Nueva Mesa
                            </button>
                        </div>

                        <div className="tables-grid">
                            {tables.map((table) => (
                                <div key={table.id} className="table-card card">
                                    <div className="table-header">
                                        <span className="table-number">Mesa {table.number}</span>
                                        <span className={`status-dot ${table.status}`}></span>
                                    </div>
                                    <p>Capacidad: {table.capacity}</p>
                                    <div className="table-assign">
                                        <label>Garzón asignado:</label>
                                        <select
                                            value={table.assigned_to || ""}
                                            onChange={(e) => assignTable(table.id, e.target.value)}
                                            className="input"
                                        >
                                            <option value="">Sin asignar</option>
                                            {garzones.map((g) => (
                                                <option key={g.id} value={g.id}>{g.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="table-actions">
                                        <Link href={`/menu/table-${String(table.number).padStart(3, '0')}`} className="btn btn-secondary btn-sm">
                                            Ver Menú
                                        </Link>
                                        <button
                                            className="btn btn-danger btn-sm"
                                            onClick={() => deleteTable(table.id)}
                                        >
                                            Eliminar
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {showTableForm && (
                            <>
                                <div className="overlay" onClick={() => setShowTableForm(false)}></div>
                                <div className="modal">
                                    <h2>Nueva Mesa</h2>
                                    <form onSubmit={createTable}>
                                        <div className="input-group">
                                            <label>Número de Mesa</label>
                                            <input
                                                type="number"
                                                className="input"
                                                value={newTable.number}
                                                onChange={(e) => setNewTable({ ...newTable, number: parseInt(e.target.value) })}
                                                required
                                            />
                                        </div>
                                        <div className="input-group mt-md">
                                            <label>Capacidad</label>
                                            <input
                                                type="number"
                                                className="input"
                                                value={newTable.capacity}
                                                onChange={(e) => setNewTable({ ...newTable, capacity: parseInt(e.target.value) })}
                                                required
                                            />
                                        </div>
                                        <div className="form-actions mt-lg">
                                            <button type="button" className="btn btn-ghost" onClick={() => setShowTableForm(false)}>
                                                Cancelar
                                            </button>
                                            <button type="submit" className="btn btn-primary">
                                                Crear Mesa
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </>
                        )}
                    </div>
                )}

                {/* Users */}
                {activeTab === "users" && (
                    <div className="users-view">
                        <div className="view-header">
                            <h1>Gestión de Usuarios</h1>
                            <button className="btn btn-primary" onClick={() => setShowUserForm(true)}>
                                + Nuevo Usuario
                            </button>
                        </div>

                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Nombre</th>
                                    <th>Usuario</th>
                                    <th>Rol</th>
                                    <th>Estado</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((u) => (
                                    <tr key={u.id}>
                                        <td>{u.name}</td>
                                        <td>{u.username}</td>
                                        <td>
                                            <span className="badge badge-gold">
                                                {u.role === "admin" ? "👔 Admin" :
                                                    u.role === "garzon" ? "🧑‍🍳 Garzón" : "🔥 Cocina"}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`status-dot ${u.active ? "active" : "inactive"}`}></span>
                                            {u.active ? "Activo" : "Inactivo"}
                                        </td>
                                        <td>
                                            {u.id !== user?.id && (
                                                <button
                                                    className="btn btn-danger btn-sm"
                                                    onClick={() => deleteUser(u.id)}
                                                >
                                                    Eliminar
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {showUserForm && (
                            <>
                                <div className="overlay" onClick={() => setShowUserForm(false)}></div>
                                <div className="modal">
                                    <h2>Nuevo Usuario</h2>
                                    <form onSubmit={createUser}>
                                        <div className="input-group">
                                            <label>Nombre completo</label>
                                            <input
                                                type="text"
                                                className="input"
                                                value={newUser.name}
                                                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="input-group mt-md">
                                            <label>Usuario</label>
                                            <input
                                                type="text"
                                                className="input"
                                                value={newUser.username}
                                                onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="input-group mt-md">
                                            <label>Contraseña</label>
                                            <input
                                                type="password"
                                                className="input"
                                                value={newUser.password}
                                                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="input-group mt-md">
                                            <label>Rol</label>
                                            <select
                                                className="input"
                                                value={newUser.role}
                                                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                                            >
                                                <option value="garzon">Garzón</option>
                                                <option value="cocina">Cocina</option>
                                                <option value="admin">Administrador</option>
                                            </select>
                                        </div>
                                        <div className="form-actions mt-lg">
                                            <button type="button" className="btn btn-ghost" onClick={() => setShowUserForm(false)}>
                                                Cancelar
                                            </button>
                                            <button type="submit" className="btn btn-primary">
                                                Crear Usuario
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </>
                        )}
                    </div>
                )}

                {/* Orders */}
                {activeTab === "orders" && (
                    <div className="orders-view">
                        <h1>Todos los Pedidos</h1>
                        <div className="orders-list">
                            {orders.map((order) => (
                                <div key={order.id} className="order-card card">
                                    <div className="order-header">
                                        <span>Mesa {order.table_number}</span>
                                        <span className={`badge badge-${order.status}`}>{order.status}</span>
                                        <span className="text-gold">{formatPrice(order.total)}</span>
                                    </div>
                                    <div className="order-items">
                                        {order.items?.slice(0, 3).map((item, idx) => (
                                            <span key={idx}>{item.quantity}x {item.item_name}</span>
                                        ))}
                                        {order.items?.length > 3 && <span>... y {order.items.length - 3} más</span>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Menu */}
                {activeTab === "menu" && (
                    <div className="menu-view">
                        <h1>Gestión del Menú</h1>
                        <p className="text-muted mb-lg">Vista de categorías y platos configurados</p>
                        {menu.map((category) => (
                            <div key={category.id} className="category-section">
                                <h2>{category.icon} {category.name}</h2>
                                <div className="menu-items-grid">
                                    {category.items?.map((item) => (
                                        <div key={item.id} className="menu-item card">
                                            <h3>{item.name}</h3>
                                            <p className="text-muted">{item.description}</p>
                                            <span className="text-gold">{formatPrice(item.price)}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <style jsx>{`
        .admin-dashboard {
          min-height: 100vh;
          display: flex;
          background: var(--bg-primary);
        }

        .loading-screen {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: var(--space-md);
          width: 100%;
        }

        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 3px solid var(--border-color);
          border-top-color: var(--accent-gold);
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .sidebar {
          width: 260px;
          background: var(--bg-secondary);
          border-right: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          padding: var(--space-lg);
        }

        .sidebar-header {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          font-size: 1.25rem;
          font-weight: 700;
          margin-bottom: var(--space-xl);
        }

        .logo-icon {
          font-size: 1.75rem;
        }

        .sidebar-nav {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: var(--space-xs);
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          padding: var(--space-md);
          background: none;
          border: none;
          border-radius: var(--radius-md);
          color: var(--text-secondary);
          cursor: pointer;
          text-align: left;
          transition: all var(--transition-fast);
        }

        .nav-item:hover {
          background: var(--bg-card);
          color: var(--text-primary);
        }

        .nav-item.active {
          background: var(--accent-gold-glow);
          color: var(--accent-gold);
        }

        .sidebar-footer {
          padding-top: var(--space-lg);
          border-top: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          gap: var(--space-sm);
        }

        .user-info {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          padding: var(--space-sm);
        }

        .main-content {
          flex: 1;
          padding: var(--space-xl);
          overflow-y: auto;
        }

        .view-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-xl);
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: var(--space-lg);
          margin-bottom: var(--space-xl);
        }

        .stat-card {
          display: flex;
          align-items: center;
          gap: var(--space-lg);
          padding: var(--space-lg);
        }

        .stat-icon {
          font-size: 2.5rem;
        }

        .stat-info {
          display: flex;
          flex-direction: column;
        }

        .stat-value {
          font-size: 1.75rem;
          font-weight: 700;
          color: var(--accent-gold);
        }

        .stat-label {
          color: var(--text-muted);
        }

        .tables-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: var(--space-lg);
        }

        .table-card {
          padding: var(--space-lg);
        }

        .table-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-md);
        }

        .table-number {
          font-size: 1.25rem;
          font-weight: 600;
        }

        .table-assign {
          margin: var(--space-md) 0;
        }

        .table-assign label {
          display: block;
          font-size: 0.85rem;
          color: var(--text-muted);
          margin-bottom: var(--space-xs);
        }

        .table-actions {
          display: flex;
          gap: var(--space-sm);
          margin-top: var(--space-md);
        }

        .recent-orders {
          display: flex;
          flex-direction: column;
          gap: var(--space-sm);
        }

        .order-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--space-md);
        }

        .orders-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-md);
        }

        .order-card {
          padding: var(--space-lg);
        }

        .order-header {
          display: flex;
          align-items: center;
          gap: var(--space-md);
          margin-bottom: var(--space-sm);
        }

        .order-items {
          display: flex;
          gap: var(--space-md);
          flex-wrap: wrap;
          color: var(--text-muted);
          font-size: 0.9rem;
        }

        .category-section {
          margin-bottom: var(--space-xl);
        }

        .menu-items-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
          gap: var(--space-md);
          margin-top: var(--space-md);
        }

        .menu-item {
          padding: var(--space-lg);
        }

        .menu-item h3 {
          margin: 0 0 var(--space-sm);
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: var(--space-md);
        }

        .badge-pending { background: var(--warning-bg); color: var(--warning); }
        .badge-validated { background: var(--info-bg); color: var(--info); }
        .badge-preparing { background: var(--info-bg); color: var(--info); }
        .badge-ready { background: var(--success-bg); color: var(--success); }
        .badge-delivered { background: var(--accent-gold-glow); color: var(--accent-gold); }
        .badge-rejected { background: var(--error-bg); color: var(--error); }
      `}</style>
        </main>
    );
}
