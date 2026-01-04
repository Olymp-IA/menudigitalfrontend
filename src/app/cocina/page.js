"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import supabase from "@/lib/supabase";

export default function CocinaDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
    // Auto-refresh cada 30 segundos
    const interval = setInterval(() => {
      if (user) fetchOrders();
    }, 30000);
    return () => clearInterval(interval);
  }, [user]);

  const checkAuth = () => {
    const userData = localStorage.getItem("user");

    if (!userData) {
      router.push("/login");
      return;
    }

    const parsedUser = JSON.parse(userData);
    if (parsedUser.role !== "cocina") {
      router.push("/login");
      return;
    }

    setUser(parsedUser);
    fetchOrders();
  };

  const fetchOrders = async () => {
    try {
      const { data, error } = await supabase
        .from("orders")
        .select(`
          *,
          tables!inner(number),
          order_items(*, menu_items(name))
        `)
        .in("status", ["validated", "preparing"])
        .order("created_at", { ascending: true });

      if (error) throw error;

      const formattedOrders = data.map(order => ({
        ...order,
        table_number: order.tables?.number,
        items: order.order_items?.map(oi => ({
          quantity: oi.quantity,
          item_name: oi.menu_items?.name
        }))
      }));

      setOrders(formattedOrders || []);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      const { error } = await supabase
        .from("orders")
        .update({ status })
        .eq("id", orderId);

      if (error) throw error;
      fetchOrders();
    } catch (error) {
      console.error("Error updating order:", error);
    }
  };

  const logout = () => {
    localStorage.removeItem("user");
    router.push("/login");
  };

  const getTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000 / 60);
    if (diff < 1) return "Ahora";
    if (diff < 60) return `${diff} min`;
    return `${Math.floor(diff / 60)}h ${diff % 60}m`;
  };

  const validatedOrders = orders.filter(o => o.status === "validated");
  const preparingOrders = orders.filter(o => o.status === "preparing");

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Cargando...</p>
      </div>
    );
  }

  return (
    <main className="kitchen-dashboard">
      {/* Header */}
      <header className="kitchen-header">
        <div className="header-left">
          <span className="header-icon">🔥</span>
          <div>
            <h1>Panel Cocina</h1>
            <p>{new Date().toLocaleDateString("es-CL", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric"
            })}</p>
          </div>
        </div>
        <div className="header-right">
          <div className="stats">
            <div className="stat">
              <span className="stat-value">{validatedOrders.length}</span>
              <span className="stat-label">Pendientes</span>
            </div>
            <div className="stat">
              <span className="stat-value">{preparingOrders.length}</span>
              <span className="stat-label">Preparando</span>
            </div>
          </div>
          <button className="btn btn-ghost" onClick={logout}>
            Salir
          </button>
        </div>
      </header>

      {/* Kanban Board */}
      <div className="kanban-board">
        {/* Pendientes Column */}
        <div className="kanban-column pending">
          <div className="column-header">
            <h2>📥 Pendientes</h2>
            <span className="count">{validatedOrders.length}</span>
          </div>
          <div className="column-content">
            {validatedOrders.length === 0 ? (
              <div className="empty-column">
                <p>No hay pedidos pendientes</p>
              </div>
            ) : (
              validatedOrders.map((order) => (
                <div key={order.id} className="order-ticket">
                  <div className="ticket-header">
                    <span className="ticket-table">Mesa {order.table_number}</span>
                    <span className="ticket-time">{getTimeAgo(order.created_at)}</span>
                  </div>
                  <div className="ticket-items">
                    {order.items?.map((item, idx) => (
                      <div key={idx} className="ticket-item">
                        <span className="item-qty">{item.quantity}x</span>
                        <span className="item-name">{item.item_name}</span>
                      </div>
                    ))}
                  </div>
                  {order.notes && (
                    <div className="ticket-notes">
                      📝 {order.notes}
                    </div>
                  )}
                  <button
                    className="btn btn-primary"
                    onClick={() => updateOrderStatus(order.id, "preparing")}
                  >
                    👨‍🍳 Comenzar a Preparar
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* En Preparación Column */}
        <div className="kanban-column preparing">
          <div className="column-header">
            <h2>👨‍🍳 En Preparación</h2>
            <span className="count">{preparingOrders.length}</span>
          </div>
          <div className="column-content">
            {preparingOrders.length === 0 ? (
              <div className="empty-column">
                <p>No hay pedidos en preparación</p>
              </div>
            ) : (
              preparingOrders.map((order) => (
                <div key={order.id} className="order-ticket preparing">
                  <div className="ticket-header">
                    <span className="ticket-table">Mesa {order.table_number}</span>
                    <span className="ticket-time">{getTimeAgo(order.created_at)}</span>
                  </div>
                  <div className="ticket-items">
                    {order.items?.map((item, idx) => (
                      <div key={idx} className="ticket-item">
                        <span className="item-qty">{item.quantity}x</span>
                        <span className="item-name">{item.item_name}</span>
                      </div>
                    ))}
                  </div>
                  {order.notes && (
                    <div className="ticket-notes">
                      📝 {order.notes}
                    </div>
                  )}
                  <button
                    className="btn btn-success"
                    onClick={() => updateOrderStatus(order.id, "ready")}
                  >
                    ✅ Marcar como Listo
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .kitchen-dashboard {
          min-height: 100vh;
          background: var(--bg-primary);
          display: flex;
          flex-direction: column;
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

        .kitchen-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--space-lg) var(--space-xl);
          background: var(--bg-secondary);
          border-bottom: 1px solid var(--border-color);
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: var(--space-md);
        }

        .header-icon {
          font-size: 3rem;
        }

        .header-left h1 {
          margin: 0;
          font-size: 2rem;
        }

        .header-left p {
          margin: 0;
          color: var(--text-muted);
          text-transform: capitalize;
        }

        .header-right {
          display: flex;
          align-items: center;
          gap: var(--space-xl);
        }

        .stats {
          display: flex;
          gap: var(--space-lg);
        }

        .stat {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: var(--space-sm) var(--space-lg);
          background: var(--bg-card);
          border-radius: var(--radius-md);
        }

        .stat-value {
          font-size: 2rem;
          font-weight: 700;
          color: var(--accent-gold);
        }

        .stat-label {
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        .kanban-board {
          flex: 1;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--space-lg);
          padding: var(--space-lg);
          overflow: hidden;
        }

        .kanban-column {
          display: flex;
          flex-direction: column;
          background: var(--bg-secondary);
          border-radius: var(--radius-lg);
          overflow: hidden;
        }

        .column-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--space-lg);
          background: var(--bg-card);
          border-bottom: 1px solid var(--border-color);
        }

        .column-header h2 {
          margin: 0;
          font-size: 1.25rem;
        }

        .column-header .count {
          background: var(--accent-gold);
          color: var(--bg-primary);
          padding: var(--space-xs) var(--space-sm);
          border-radius: var(--radius-full);
          font-weight: 700;
          min-width: 30px;
          text-align: center;
        }

        .column-content {
          flex: 1;
          overflow-y: auto;
          padding: var(--space-md);
          display: flex;
          flex-direction: column;
          gap: var(--space-md);
        }

        .empty-column {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-muted);
        }

        .order-ticket {
          background: var(--bg-card);
          border: 2px solid var(--warning);
          border-radius: var(--radius-lg);
          padding: var(--space-lg);
          animation: slideIn 0.3s ease;
        }

        .order-ticket.preparing {
          border-color: var(--info);
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .ticket-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-md);
        }

        .ticket-table {
          font-size: 1.5rem;
          font-weight: 700;
        }

        .ticket-time {
          color: var(--text-muted);
          font-size: 0.9rem;
        }

        .ticket-items {
          margin-bottom: var(--space-md);
        }

        .ticket-item {
          display: flex;
          gap: var(--space-sm);
          padding: var(--space-sm) 0;
          border-bottom: 1px dashed var(--border-color);
          font-size: 1.1rem;
        }

        .ticket-item:last-child {
          border-bottom: none;
        }

        .item-qty {
          font-weight: 700;
          color: var(--accent-gold);
          min-width: 40px;
        }

        .ticket-notes {
          background: var(--warning-bg);
          color: var(--warning);
          padding: var(--space-sm) var(--space-md);
          border-radius: var(--radius-md);
          margin-bottom: var(--space-md);
          font-size: 0.95rem;
        }

        .order-ticket button {
          width: 100%;
        }

        @media (max-width: 768px) {
          .kanban-board {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </main>
  );
}
