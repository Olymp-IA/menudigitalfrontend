"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import supabase from "@/lib/supabase";

export default function GarzonDashboard() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [tables, setTables] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("tables");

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
        if (parsedUser.role !== "garzon") {
            router.push("/login");
            return;
        }

        setUser(parsedUser);
        fetchData(parsedUser);
    };

    const fetchData = async (currentUser) => {
        try {
            // Obtener mesas asignadas a este garzón
            const { data: tablesData, error: tablesError } = await supabase
                .from("tables")
                .select("*")
                .eq("assigned_to", currentUser.id);

            if (tablesError) throw tablesError;

            // Obtener pedidos de esas mesas
            const tableIds = tablesData.map(t => t.id);
            const { data: ordersData, error: ordersError } = await supabase
                .from("orders")
                .select(`
          *,
          tables!inner(number),
          order_items(*, menu_items(name))
        `)
                .in("table_id", tableIds)
                .order("created_at", { ascending: false });

            if (ordersError) throw ordersError;

            // Formatear pedidos con info de mesa y items
            const formattedOrders = ordersData.map(order => ({
                ...order,
                table_number: order.tables?.number,
                items: order.order_items?.map(oi => ({
                    quantity: oi.quantity,
                    item_name: oi.menu_items?.name,
                    unit_price: oi.unit_price
                }))
            }));

            setTables(tablesData || []);
            setOrders(formattedOrders || []);
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleValidateOrder = async (orderId) => {
        try {
            const { error } = await supabase
                .from("orders")
                .update({ status: "validated", validated_by: user.id })
                .eq("id", orderId);

            if (error) throw error;
            fetchData(user);
        } catch (error) {
            console.error("Error validating order:", error);
        }
    };

    const handleRejectOrder = async (orderId) => {
        const reason = prompt("Razón del rechazo:");
        if (!reason) return;

        try {
            const { error } = await supabase
                .from("orders")
                .update({ status: "rejected", notes: reason })
                .eq("id", orderId);

            if (error) throw error;
            fetchData(user);
        } catch (error) {
            console.error("Error rejecting order:", error);
        }
    };

    const handleDeliverOrder = async (orderId) => {
        try {
            const { error } = await supabase
                .from("orders")
                .update({ status: "delivered" })
                .eq("id", orderId);

            if (error) throw error;
            fetchData(user);
        } catch (error) {
            console.error("Error delivering order:", error);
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

    const getStatusBadge = (status) => {
        const statusMap = {
            pending: { label: "Pendiente", class: "badge-warning" },
            validated: { label: "Validado", class: "badge-info" },
            preparing: { label: "Preparando", class: "badge-info" },
            ready: { label: "¡Listo!", class: "badge-success" },
            delivered: { label: "Entregado", class: "badge-gold" },
            rejected: { label: "Rechazado", class: "badge-error" },
        };
        const s = statusMap[status] || { label: status, class: "" };
        return <span className={`badge ${s.class}`}>{s.label}</span>;
    };

    const pendingOrders = orders.filter(o => o.status === "pending");
    const readyOrders = orders.filter(o => o.status === "ready");
    const billRequests = orders.filter(o => o.bill_requested && o.status !== "delivered");

    if (loading) {
        return (
            <div className="loading-screen">
                <div className="loading-spinner"></div>
                <p>Cargando...</p>
            </div>
        );
    }

    return (
        <main className="dashboard">
            {/* Header */}
            <header className="dashboard-header glass">
                <div className="header-content">
                    <div className="header-left">
                        <span className="header-icon">🧑‍🍳</span>
                        <div>
                            <h1>Panel Garzón</h1>
                            <p className="text-muted">Hola, {user?.name}</p>
                        </div>
                    </div>
                    <button className="btn btn-ghost" onClick={logout}>
                        Cerrar Sesión
                    </button>
                </div>
            </header>

            {/* Alerts */}
            <div className="alerts-section">
                {pendingOrders.length > 0 && (
                    <div className="alert alert-warning">
                        🔔 {pendingOrders.length} pedido(s) pendiente(s) de validación
                    </div>
                )}
                {readyOrders.length > 0 && (
                    <div className="alert alert-success">
                        ✅ {readyOrders.length} pedido(s) listo(s) para entregar
                    </div>
                )}
                {billRequests.length > 0 && (
                    <div className="alert alert-info">
                        💳 {billRequests.length} solicitud(es) de cuenta
                    </div>
                )}
            </div>

            {/* Tabs */}
            <nav className="tabs-nav">
                <button
                    className={`tab ${activeTab === "tables" ? "active" : ""}`}
                    onClick={() => setActiveTab("tables")}
                >
                    🪑 Mis Mesas ({tables.length})
                </button>
                <button
                    className={`tab ${activeTab === "orders" ? "active" : ""}`}
                    onClick={() => setActiveTab("orders")}
                >
                    📋 Pedidos ({orders.length})
                </button>
            </nav>

            {/* Content */}
            <div className="dashboard-content">
                {activeTab === "tables" && (
                    <div className="tables-grid">
                        {tables.map((table) => (
                            <div key={table.id} className={`table-card card ${table.status}`}>
                                <div className="table-header">
                                    <span className="table-number">Mesa {table.number}</span>
                                    <span className={`status-dot ${table.status}`}></span>
                                </div>
                                <div className="table-info">
                                    <p>Capacidad: {table.capacity} personas</p>
                                    <p>Estado: {table.status === "available" ? "Disponible" :
                                        table.status === "occupied" ? "Ocupada" : "Reservada"}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === "orders" && (
                    <div className="orders-list">
                        {orders.length === 0 ? (
                            <div className="empty-state">
                                <p>No hay pedidos</p>
                            </div>
                        ) : (
                            orders.map((order) => (
                                <div key={order.id} className="order-card card">
                                    <div className="order-header">
                                        <div>
                                            <span className="order-table">Mesa {order.table_number}</span>
                                            {getStatusBadge(order.status)}
                                            {order.bill_requested && (
                                                <span className="badge badge-warning">💳 Cuenta</span>
                                            )}
                                        </div>
                                        <span className="order-total">{formatPrice(order.total)}</span>
                                    </div>

                                    <div className="order-items">
                                        {order.items?.map((item, idx) => (
                                            <div key={idx} className="order-item">
                                                <span>{item.quantity}x {item.item_name}</span>
                                                <span className="text-muted">{formatPrice(item.unit_price * item.quantity)}</span>
                                            </div>
                                        ))}
                                    </div>

                                    {order.notes && (
                                        <p className="order-notes">📝 {order.notes}</p>
                                    )}

                                    <div className="order-actions">
                                        {order.status === "pending" && (
                                            <>
                                                <button
                                                    className="btn btn-success btn-sm"
                                                    onClick={() => handleValidateOrder(order.id)}
                                                >
                                                    ✓ Validar
                                                </button>
                                                <button
                                                    className="btn btn-danger btn-sm"
                                                    onClick={() => handleRejectOrder(order.id)}
                                                >
                                                    ✕ Rechazar
                                                </button>
                                            </>
                                        )}
                                        {order.status === "ready" && (
                                            <button
                                                className="btn btn-primary btn-sm"
                                                onClick={() => handleDeliverOrder(order.id)}
                                            >
                                                📦 Marcar Entregado
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>

            <style jsx>{`
        .dashboard {
          min-height: 100vh;
          background: var(--bg-primary);
        }

        .loading-screen {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: var(--space-md);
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

        /* Header */
        .dashboard-header {
          padding: var(--space-md) var(--space-lg);
          border-bottom: 1px solid var(--border-color);
        }

        .header-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          max-width: 1200px;
          margin: 0 auto;
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: var(--space-md);
        }

        .header-icon {
          font-size: 2.5rem;
        }

        .header-left h1 {
          font-size: 1.5rem;
          margin: 0;
        }

        /* Alerts */
        .alerts-section {
          max-width: 1200px;
          margin: 0 auto;
          padding: var(--space-md) var(--space-lg);
          display: flex;
          flex-direction: column;
          gap: var(--space-sm);
        }

        .alert {
          padding: var(--space-md);
          border-radius: var(--radius-md);
          font-weight: 500;
        }

        .alert-warning {
          background: var(--warning-bg);
          color: var(--warning);
          border: 1px solid var(--warning);
        }

        .alert-success {
          background: var(--success-bg);
          color: var(--success);
          border: 1px solid var(--success);
        }

        .alert-info {
          background: var(--info-bg);
          color: var(--info);
          border: 1px solid var(--info);
        }

        /* Tabs */
        .tabs-nav {
          display: flex;
          gap: var(--space-sm);
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 var(--space-lg);
          border-bottom: 1px solid var(--border-color);
        }

        .tab {
          padding: var(--space-md) var(--space-lg);
          background: none;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          border-bottom: 2px solid transparent;
          transition: all var(--transition-fast);
        }

        .tab:hover {
          color: var(--text-primary);
        }

        .tab.active {
          color: var(--accent-gold);
          border-bottom-color: var(--accent-gold);
        }

        /* Content */
        .dashboard-content {
          max-width: 1200px;
          margin: 0 auto;
          padding: var(--space-lg);
        }

        /* Tables Grid */
        .tables-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
          gap: var(--space-md);
        }

        .table-card {
          padding: var(--space-lg);
        }

        .table-card.occupied {
          border-color: var(--warning);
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

        .table-info p {
          margin: var(--space-xs) 0;
          font-size: 0.9rem;
        }

        /* Orders List */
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
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-md);
        }

        .order-header > div {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
        }

        .order-table {
          font-weight: 600;
          font-size: 1.1rem;
        }

        .order-total {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--accent-gold);
        }

        .order-items {
          background: var(--bg-secondary);
          border-radius: var(--radius-md);
          padding: var(--space-md);
          margin-bottom: var(--space-md);
        }

        .order-item {
          display: flex;
          justify-content: space-between;
          padding: var(--space-xs) 0;
        }

        .order-notes {
          font-size: 0.9rem;
          color: var(--text-muted);
          font-style: italic;
          margin-bottom: var(--space-md);
        }

        .order-actions {
          display: flex;
          gap: var(--space-sm);
        }

        .empty-state {
          text-align: center;
          padding: var(--space-3xl);
          color: var(--text-muted);
        }
      `}</style>
        </main>
    );
}
