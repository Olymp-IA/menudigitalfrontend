"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import supabase from "@/lib/supabase";

export default function MenuPage() {
  const params = useParams();
  const tableId = params.tableId;

  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [orderStatus, setOrderStatus] = useState(null);
  const [showCart, setShowCart] = useState(false);
  const [orderNotes, setOrderNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      // Obtener categorías
      const { data: categories, error: catError } = await supabase
        .from("categories")
        .select("*")
        .eq("active", true)
        .order("sort_order");

      if (catError) throw catError;

      // Obtener items del menú
      const { data: items, error: itemsError } = await supabase
        .from("menu_items")
        .select("*")
        .eq("available", true)
        .order("sort_order");

      if (itemsError) throw itemsError;

      // Combinar categorías con sus items
      const menuData = categories.map(cat => ({
        ...cat,
        items: items.filter(item => item.category_id === cat.id)
      }));

      setMenu(menuData);
      if (menuData.length > 0) {
        setActiveCategory(menuData[0].id);
      }
    } catch (err) {
      setError("Error al cargar el menú");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (item) => {
    const existing = cart.find((c) => c.id === item.id);
    if (existing) {
      setCart(cart.map((c) =>
        c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
      ));
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  };

  const removeFromCart = (itemId) => {
    const existing = cart.find((c) => c.id === itemId);
    if (existing && existing.quantity > 1) {
      setCart(cart.map((c) =>
        c.id === itemId ? { ...c, quantity: c.quantity - 1 } : c
      ));
    } else {
      setCart(cart.filter((c) => c.id !== itemId));
    }
  };

  const getCartTotal = () => {
    return cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  };

  const getCartCount = () => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  };

  const submitOrder = async () => {
    if (cart.length === 0) return;

    setSubmitting(true);
    try {
      // Buscar mesa por número o id
      let tableNumber = tableId?.replace("table-", "").replace(/^0+/, "");
      const { data: table, error: tableError } = await supabase
        .from("tables")
        .select("id, number")
        .eq("number", parseInt(tableNumber))
        .single();

      if (tableError || !table) {
        throw new Error("Mesa no encontrada");
      }

      const total = getCartTotal();

      // Crear pedido
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          table_id: table.id,
          notes: orderNotes,
          total: total,
          status: "pending"
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // Crear items del pedido
      const orderItems = cart.map(item => ({
        order_id: order.id,
        menu_item_id: item.id,
        quantity: item.quantity,
        unit_price: item.price
      }));

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItems);

      if (itemsError) throw itemsError;

      setOrderStatus({
        orderId: order.id,
        status: "pending",
        total: total,
        message: "Tu pedido ha sido enviado. Un garzón lo validará pronto.",
      });
      setCart([]);
      setShowCart(false);
      setOrderNotes("");
    } catch (err) {
      setError(err.message);
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const requestBill = async () => {
    if (!orderStatus?.orderId) return;

    try {
      const { error } = await supabase
        .from("orders")
        .update({ bill_requested: true })
        .eq("id", orderStatus.orderId);

      if (error) throw error;

      setOrderStatus((prev) => ({
        ...prev,
        billRequested: true,
        message: "Cuenta solicitada. Un garzón te atenderá pronto.",
      }));
    } catch (err) {
      setError(err.message);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("es-CL", {
      style: "currency",
      currency: "CLP",
    }).format(price);
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Cargando menú...</p>
      </div>
    );
  }

  return (
    <main className="menu-page">
      {/* Header */}
      <header className="menu-header glass">
        <div className="header-content">
          <div className="restaurant-info">
            <span className="restaurant-icon">🍽️</span>
            <div>
              <h1>Menu<span className="text-gold">Digital</span></h1>
              <p className="table-info">Mesa #{tableId?.replace("table-", "").padStart(2, "0")}</p>
            </div>
          </div>

          {getCartCount() > 0 && (
            <button className="cart-button btn btn-primary" onClick={() => setShowCart(true)}>
              🛒 {getCartCount()}
            </button>
          )}
        </div>
      </header>

      {/* Order Status */}
      {orderStatus && (
        <div className="order-status-banner">
          <div className="status-content">
            <span className="status-icon">
              {orderStatus.billRequested ? "💳" : "📋"}
            </span>
            <div className="status-info">
              <strong>
                {orderStatus.billRequested
                  ? "Cuenta solicitada"
                  : "Pedido enviado"}
              </strong>
              <p>{orderStatus.message}</p>
            </div>
            {!orderStatus.billRequested && (
              <button className="btn btn-secondary btn-sm" onClick={requestBill}>
                Pedir Cuenta
              </button>
            )}
          </div>
        </div>
      )}

      {/* Categories */}
      <nav className="categories-nav">
        <div className="categories-scroll">
          {menu.map((category) => (
            <button
              key={category.id}
              className={`category-btn ${activeCategory === category.id ? "active" : ""}`}
              onClick={() => setActiveCategory(category.id)}
            >
              <span className="category-icon">{category.icon}</span>
              <span className="category-name">{category.name}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Menu Items */}
      <section className="menu-items">
        {menu
          .filter((cat) => cat.id === activeCategory)
          .map((category) => (
            <div key={category.id}>
              <h2 className="category-title">
                {category.icon} {category.name}
              </h2>
              <p className="category-description">{category.description}</p>

              <div className="items-grid">
                {category.items.map((item) => {
                  const inCart = cart.find((c) => c.id === item.id);
                  return (
                    <div key={item.id} className="menu-item card">
                      <div className="item-image">
                        {item.featured && <span className="featured-badge">⭐</span>}
                        <div className="image-placeholder">
                          {category.icon}
                        </div>
                      </div>
                      <div className="item-info">
                        <h3 className="item-name">{item.name}</h3>
                        <p className="item-description">{item.description}</p>
                        <div className="item-footer">
                          <span className="item-price">{formatPrice(item.price)}</span>
                          {inCart ? (
                            <div className="quantity-controls">
                              <button onClick={() => removeFromCart(item.id)}>−</button>
                              <span>{inCart.quantity}</span>
                              <button onClick={() => addToCart(item)}>+</button>
                            </div>
                          ) : (
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => addToCart(item)}
                            >
                              Agregar
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
      </section>

      {/* Cart Modal */}
      {showCart && (
        <>
          <div className="overlay" onClick={() => setShowCart(false)}></div>
          <div className="cart-modal">
            <div className="cart-header">
              <h2>🛒 Tu Pedido</h2>
              <button className="close-btn" onClick={() => setShowCart(false)}>✕</button>
            </div>

            {cart.length === 0 ? (
              <div className="empty-cart">
                <p>Tu carrito está vacío</p>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <div key={item.id} className="cart-item">
                      <div className="cart-item-info">
                        <h4>{item.name}</h4>
                        <p className="text-muted">{formatPrice(item.price)} c/u</p>
                      </div>
                      <div className="cart-item-controls">
                        <div className="quantity-controls">
                          <button onClick={() => removeFromCart(item.id)}>−</button>
                          <span>{item.quantity}</span>
                          <button onClick={() => addToCart(item)}>+</button>
                        </div>
                        <span className="item-subtotal">
                          {formatPrice(Number(item.price) * item.quantity)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="cart-notes">
                  <label>Notas del pedido (opcional)</label>
                  <textarea
                    className="input"
                    placeholder="Ej: Sin cebolla, término medio..."
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                  />
                </div>

                <div className="cart-total">
                  <span>Total</span>
                  <span className="total-amount">{formatPrice(getCartTotal())}</span>
                </div>

                <button
                  className="btn btn-primary btn-lg"
                  style={{ width: "100%" }}
                  onClick={submitOrder}
                  disabled={submitting}
                >
                  {submitting ? "Enviando..." : "Confirmar Pedido"}
                </button>
              </>
            )}
          </div>
        </>
      )}

      {/* Error Toast */}
      {error && (
        <div className="toast toast-error">
          {error}
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}

      <style jsx>{`
        .menu-page {
          min-height: 100vh;
          padding-bottom: 100px;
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
        .menu-header {
          position: sticky;
          top: 0;
          z-index: 50;
          padding: var(--space-md) var(--space-lg);
          border-bottom: 1px solid var(--border-color);
        }

        .header-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          max-width: 800px;
          margin: 0 auto;
        }

        .restaurant-info {
          display: flex;
          align-items: center;
          gap: var(--space-md);
        }

        .restaurant-icon {
          font-size: 2.5rem;
        }

        .restaurant-info h1 {
          font-size: 1.5rem;
          margin: 0;
        }

        .table-info {
          font-size: 0.85rem;
          color: var(--text-muted);
          margin: 0;
        }

        .cart-button {
          position: relative;
        }

        /* Order Status */
        .order-status-banner {
          background: var(--success-bg);
          border-bottom: 1px solid var(--success);
          padding: var(--space-md) var(--space-lg);
        }

        .status-content {
          display: flex;
          align-items: center;
          gap: var(--space-md);
          max-width: 800px;
          margin: 0 auto;
        }

        .status-icon {
          font-size: 2rem;
        }

        .status-info {
          flex: 1;
        }

        .status-info strong {
          color: var(--success);
        }

        .status-info p {
          margin: 0;
          font-size: 0.85rem;
        }

        /* Categories */
        .categories-nav {
          position: sticky;
          top: 73px;
          z-index: 40;
          background: var(--bg-primary);
          border-bottom: 1px solid var(--border-color);
        }

        .categories-scroll {
          display: flex;
          overflow-x: auto;
          gap: var(--space-sm);
          padding: var(--space-md) var(--space-lg);
          max-width: 800px;
          margin: 0 auto;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none;
        }

        .categories-scroll::-webkit-scrollbar {
          display: none;
        }

        .category-btn {
          display: flex;
          align-items: center;
          gap: var(--space-xs);
          padding: var(--space-sm) var(--space-md);
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-full);
          color: var(--text-secondary);
          font-size: 0.9rem;
          cursor: pointer;
          white-space: nowrap;
          transition: all var(--transition-fast);
        }

        .category-btn:hover {
          border-color: var(--border-color-hover);
        }

        .category-btn.active {
          background: var(--accent-gold);
          color: var(--bg-primary);
          border-color: var(--accent-gold);
        }

        /* Menu Items */
        .menu-items {
          max-width: 800px;
          margin: 0 auto;
          padding: var(--space-lg);
        }

        .category-title {
          font-size: 1.5rem;
          margin-bottom: var(--space-xs);
        }

        .category-description {
          margin-bottom: var(--space-lg);
        }

        .items-grid {
          display: flex;
          flex-direction: column;
          gap: var(--space-md);
        }

        .menu-item {
          display: flex;
          gap: var(--space-md);
          padding: var(--space-md);
        }

        .item-image {
          position: relative;
          flex-shrink: 0;
        }

        .image-placeholder {
          width: 80px;
          height: 80px;
          background: var(--bg-secondary);
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2rem;
        }

        .featured-badge {
          position: absolute;
          top: -5px;
          right: -5px;
          font-size: 1rem;
        }

        .item-info {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .item-name {
          font-size: 1rem;
          margin: 0 0 var(--space-xs);
        }

        .item-description {
          font-size: 0.85rem;
          margin: 0;
          flex: 1;
        }

        .item-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: var(--space-sm);
        }

        .item-price {
          font-weight: 600;
          color: var(--accent-gold);
        }

        .quantity-controls {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          background: var(--bg-secondary);
          border-radius: var(--radius-full);
          padding: var(--space-xs);
        }

        .quantity-controls button {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          border: none;
          background: var(--bg-card);
          color: var(--text-primary);
          cursor: pointer;
          font-size: 1rem;
        }

        .quantity-controls span {
          min-width: 20px;
          text-align: center;
          font-weight: 600;
        }

        /* Cart Modal */
        .cart-modal {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          background: var(--bg-card);
          border-top-left-radius: var(--radius-xl);
          border-top-right-radius: var(--radius-xl);
          padding: var(--space-lg);
          z-index: 101;
          max-height: 80vh;
          overflow-y: auto;
        }

        .cart-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-lg);
        }

        .cart-header h2 {
          margin: 0;
        }

        .close-btn {
          background: none;
          border: none;
          color: var(--text-muted);
          font-size: 1.5rem;
          cursor: pointer;
        }

        .empty-cart {
          text-align: center;
          padding: var(--space-xl);
          color: var(--text-muted);
        }

        .cart-items {
          display: flex;
          flex-direction: column;
          gap: var(--space-md);
          margin-bottom: var(--space-lg);
        }

        .cart-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--space-md);
          background: var(--bg-secondary);
          border-radius: var(--radius-md);
        }

        .cart-item h4 {
          margin: 0;
        }

        .cart-item-controls {
          display: flex;
          align-items: center;
          gap: var(--space-md);
        }

        .item-subtotal {
          font-weight: 600;
          min-width: 80px;
          text-align: right;
        }

        .cart-notes {
          margin-bottom: var(--space-lg);
        }

        .cart-notes label {
          display: block;
          margin-bottom: var(--space-sm);
          font-size: 0.9rem;
          color: var(--text-muted);
        }

        .cart-notes textarea {
          min-height: 80px;
          resize: vertical;
        }

        .cart-total {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--space-md) 0;
          border-top: 1px solid var(--border-color);
          margin-bottom: var(--space-md);
          font-size: 1.25rem;
        }

        .total-amount {
          font-weight: 700;
          color: var(--accent-gold);
        }

        /* Toast */
        .toast {
          position: fixed;
          bottom: var(--space-lg);
          left: 50%;
          transform: translateX(-50%);
          padding: var(--space-md) var(--space-lg);
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          gap: var(--space-md);
          z-index: 200;
        }

        .toast-error {
          background: var(--error);
          color: white;
        }

        .toast button {
          background: none;
          border: none;
          color: inherit;
          cursor: pointer;
        }
      `}</style>
    </main>
  );
}
