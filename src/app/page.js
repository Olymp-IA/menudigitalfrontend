"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function HomePage() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <main className="landing">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-gradient"></div>
          <div className="hero-pattern"></div>
        </div>

        <nav className="navbar">
          <div className="container flex justify-between items-center">
            <div className="logo">
              <span className="logo-icon">🍽️</span>
              <span className="logo-text">Menu<span className="text-gold">Digital</span></span>
            </div>
            <div className="nav-links">
              <Link href="/login" className="btn btn-secondary">
                Iniciar Sesión
              </Link>
            </div>
          </div>
        </nav>

        <div className={`hero-content container ${isVisible ? 'animate-fadeIn' : ''}`}>
          <div className="hero-badge">
            <span className="badge badge-gold">✨ Sistema de Gestión Gastronómica</span>
          </div>

          <h1 className="hero-title">
            Transforma la experiencia de tu <span className="text-gold">restaurante</span>
          </h1>

          <p className="hero-subtitle">
            Menú digital interactivo, gestión de pedidos en tiempo real y
            notificaciones instantáneas para optimizar tu servicio.
          </p>

          <div className="hero-cta">
            <Link href="/menu/table-001" className="btn btn-primary btn-lg">
              Ver Demo del Menú
            </Link>
            <Link href="/login" className="btn btn-secondary btn-lg">
              Acceder al Panel
            </Link>
          </div>

          <div className="hero-stats">
            <div className="stat">
              <span className="stat-number">3</span>
              <span className="stat-label">Tipos de Usuario</span>
            </div>
            <div className="stat">
              <span className="stat-number">∞</span>
              <span className="stat-label">Mesas Configurables</span>
            </div>
            <div className="stat">
              <span className="stat-number">⚡</span>
              <span className="stat-label">Tiempo Real</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="container">
          <h2 className="section-title text-center">
            Todo lo que necesitas para <span className="text-gold">gestionar</span> tu restaurante
          </h2>

          <div className="features-grid">
            <div className="feature-card card card-gold">
              <div className="feature-icon">📱</div>
              <h3>Menú QR Interactivo</h3>
              <p>Los clientes escanean el QR de la mesa y acceden al menú digital con galería de platos y precios.</p>
            </div>

            <div className="feature-card card card-gold">
              <div className="feature-icon">👔</div>
              <h3>Panel Administrador</h3>
              <p>Gestiona mesas, asigna garzones, configura el menú y visualiza reportes en tiempo real.</p>
            </div>

            <div className="feature-card card card-gold">
              <div className="feature-icon">🧑‍🍳</div>
              <h3>App Garzón (PWA)</h3>
              <p>Aplicación instalable para validar pedidos, ver estado de cocina y gestionar cuentas de mesas.</p>
            </div>

            <div className="feature-card card card-gold">
              <div className="feature-icon">🔥</div>
              <h3>Panel Cocina</h3>
              <p>Visualiza cola de pedidos, marca como "en preparación" o "listo" para notificar al garzón.</p>
            </div>

            <div className="feature-card card card-gold">
              <div className="feature-icon">🔔</div>
              <h3>Notificaciones Real-Time</h3>
              <p>WebSocket para alertas instantáneas de nuevos pedidos, pedidos listos y solicitudes de cuenta.</p>
            </div>

            <div className="feature-card card card-gold">
              <div className="feature-icon">🔐</div>
              <h3>Autenticación por Roles</h3>
              <p>Sistema seguro con JWT para administradores, garzones y personal de cocina.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section className="workflow">
        <div className="container">
          <h2 className="section-title text-center">
            <span className="text-gold">Flujo</span> del Sistema
          </h2>

          <div className="workflow-steps">
            <div className="workflow-step">
              <div className="step-number">1</div>
              <div className="step-content">
                <h4>Cliente escanea QR</h4>
                <p>Accede al menú digital de su mesa</p>
              </div>
            </div>

            <div className="workflow-arrow">→</div>

            <div className="workflow-step">
              <div className="step-number">2</div>
              <div className="step-content">
                <h4>Realiza pedido</h4>
                <p>Selecciona platos y confirma</p>
              </div>
            </div>

            <div className="workflow-arrow">→</div>

            <div className="workflow-step">
              <div className="step-number">3</div>
              <div className="step-content">
                <h4>Garzón valida</h4>
                <p>Revisa y aprueba el pedido</p>
              </div>
            </div>

            <div className="workflow-arrow">→</div>

            <div className="workflow-step">
              <div className="step-number">4</div>
              <div className="step-content">
                <h4>Cocina prepara</h4>
                <p>Recibe y marca como listo</p>
              </div>
            </div>

            <div className="workflow-arrow">→</div>

            <div className="workflow-step">
              <div className="step-number">5</div>
              <div className="step-content">
                <h4>Se entrega</h4>
                <p>Garzón lleva el pedido</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Credentials */}
      <section className="demo-section">
        <div className="container">
          <div className="demo-card card">
            <h3>🎮 Credenciales de Demo</h3>
            <p className="text-muted mb-lg">Prueba el sistema con las siguientes credenciales:</p>

            <div className="credentials-grid">
              <div className="credential">
                <span className="credential-role">👔 Admin</span>
                <code>admin / demo123</code>
              </div>
              <div className="credential">
                <span className="credential-role">🧑‍🍳 Garzón</span>
                <code>carlos / demo123</code>
              </div>
              <div className="credential">
                <span className="credential-role">🔥 Cocina</span>
                <code>chef / demo123</code>
              </div>
            </div>

            <Link href="/login" className="btn btn-primary mt-lg">
              Probar Sistema
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container text-center">
          <p className="text-muted">
            MenuDigital - Template de Sistema de Gestión Gastronómica
          </p>
        </div>
      </footer>

      <style jsx>{`
        .landing {
          min-height: 100vh;
        }

        /* Hero */
        .hero {
          position: relative;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .hero-bg {
          position: absolute;
          inset: 0;
          z-index: 0;
        }

        .hero-gradient {
          position: absolute;
          inset: 0;
          background: radial-gradient(ellipse at top, rgba(212, 168, 85, 0.15) 0%, transparent 60%);
        }

        .hero-pattern {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px);
          background-size: 40px 40px;
        }

        .navbar {
          position: relative;
          z-index: 10;
          padding: var(--space-lg) 0;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          font-size: 1.5rem;
          font-weight: 700;
        }

        .logo-icon {
          font-size: 2rem;
        }

        .hero-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          padding: var(--space-3xl) var(--space-lg);
          position: relative;
          z-index: 10;
          max-width: 900px;
          margin: 0 auto;
        }

        .hero-badge {
          margin-bottom: var(--space-lg);
        }

        .hero-title {
          font-size: clamp(2.5rem, 5vw, 4rem);
          line-height: 1.1;
          margin-bottom: var(--space-lg);
        }

        .hero-subtitle {
          font-size: 1.25rem;
          color: var(--text-secondary);
          max-width: 600px;
          margin-bottom: var(--space-xl);
        }

        .hero-cta {
          display: flex;
          gap: var(--space-md);
          flex-wrap: wrap;
          justify-content: center;
        }

        .hero-stats {
          display: flex;
          gap: var(--space-2xl);
          margin-top: var(--space-3xl);
          padding-top: var(--space-xl);
          border-top: 1px solid var(--border-color);
        }

        .stat {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-xs);
        }

        .stat-number {
          font-size: 2rem;
          font-weight: 700;
          color: var(--accent-gold);
        }

        .stat-label {
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        /* Features */
        .features {
          padding: var(--space-3xl) 0;
          background: var(--bg-secondary);
        }

        .section-title {
          margin-bottom: var(--space-2xl);
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: var(--space-lg);
        }

        .feature-card {
          text-align: center;
          padding: var(--space-xl);
        }

        .feature-icon {
          font-size: 3rem;
          margin-bottom: var(--space-md);
        }

        .feature-card h3 {
          margin-bottom: var(--space-sm);
        }

        .feature-card p {
          font-size: 0.95rem;
        }

        /* Workflow */
        .workflow {
          padding: var(--space-3xl) 0;
        }

        .workflow-steps {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: var(--space-md);
          margin-top: var(--space-xl);
        }

        .workflow-step {
          display: flex;
          align-items: center;
          gap: var(--space-md);
          background: var(--bg-card);
          padding: var(--space-md) var(--space-lg);
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
        }

        .step-number {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--accent-gold);
          color: var(--bg-primary);
          border-radius: 50%;
          font-weight: 700;
        }

        .step-content h4 {
          font-size: 1rem;
          margin: 0;
        }

        .step-content p {
          font-size: 0.85rem;
          margin: 0;
        }

        .workflow-arrow {
          color: var(--accent-gold);
          font-size: 1.5rem;
        }

        /* Demo */
        .demo-section {
          padding: var(--space-3xl) 0;
          background: var(--bg-secondary);
        }

        .demo-card {
          max-width: 600px;
          margin: 0 auto;
          text-align: center;
          padding: var(--space-2xl);
        }

        .credentials-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: var(--space-md);
          margin-top: var(--space-lg);
        }

        .credential {
          display: flex;
          flex-direction: column;
          gap: var(--space-sm);
          padding: var(--space-md);
          background: var(--bg-secondary);
          border-radius: var(--radius-md);
        }

        .credential-role {
          font-weight: 600;
        }

        .credential code {
          background: var(--bg-primary);
          padding: var(--space-xs) var(--space-sm);
          border-radius: var(--radius-sm);
          font-size: 0.85rem;
          color: var(--accent-gold);
        }

        /* Footer */
        .footer {
          padding: var(--space-xl) 0;
          border-top: 1px solid var(--border-color);
        }

        @media (max-width: 768px) {
          .hero-stats {
            flex-direction: column;
            gap: var(--space-lg);
          }

          .workflow-steps {
            flex-direction: column;
          }

          .workflow-arrow {
            transform: rotate(90deg);
          }
        }
      `}</style>
    </main>
  );
}
