"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import supabase from "@/lib/supabase";
import bcryptjs from 'bcryptjs';

export default function LoginPage() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            // Buscar usuario en Supabase
            const { data: user, error: userError } = await supabase
                .from("users")
                .select("*")
                .eq("username", username)
                .eq("active", true)
                .single();

            if (userError || !user) {
                throw new Error("Credenciales inválidas");
            }

            // Verificar contraseña
            const validPassword = await bcryptjs.compare(password, user.password);
            if (!validPassword) {
                throw new Error("Credenciales inválidas");
            }

            // Guardar sesión en localStorage
            const sessionData = {
                id: user.id,
                username: user.username,
                name: user.name,
                role: user.role,
            };
            localStorage.setItem("user", JSON.stringify(sessionData));

            // Redirigir según rol
            switch (user.role) {
                case "admin":
                    router.push("/admin");
                    break;
                case "garzon":
                    router.push("/garzon");
                    break;
                case "cocina":
                    router.push("/cocina");
                    break;
                default:
                    router.push("/");
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const fillCredentials = (user, pass) => {
        setUsername(user);
        setPassword(pass);
    };

    return (
        <main className="login-page">
            <div className="login-bg">
                <div className="login-gradient"></div>
            </div>

            <div className="login-container">
                <Link href="/" className="login-logo">
                    <span className="logo-icon">🍽️</span>
                    <span className="logo-text">Menu<span className="text-gold">Digital</span></span>
                </Link>

                <div className="login-card card">
                    <h1>Iniciar Sesión</h1>
                    <p className="text-muted mb-lg">Ingresa tus credenciales para acceder al sistema</p>

                    {error && (
                        <div className="alert alert-error">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label className="input-label">Usuario</label>
                            <input
                                type="text"
                                className="input"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Ingresa tu usuario"
                                required
                            />
                        </div>

                        <div className="input-group mt-md">
                            <label className="input-label">Contraseña</label>
                            <input
                                type="password"
                                className="input"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Ingresa tu contraseña"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary btn-lg mt-lg"
                            style={{ width: "100%" }}
                            disabled={loading}
                        >
                            {loading ? "Ingresando..." : "Ingresar"}
                        </button>
                    </form>

                    <div className="demo-credentials">
                        <p className="text-sm text-muted text-center mt-lg mb-md">
                            Credenciales de demo:
                        </p>
                        <div className="demo-buttons">
                            <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() => fillCredentials("admin", "demo123")}
                            >
                                👔 Admin
                            </button>
                            <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() => fillCredentials("carlos", "demo123")}
                            >
                                🧑‍🍳 Garzón
                            </button>
                            <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() => fillCredentials("chef", "demo123")}
                            >
                                🔥 Cocina
                            </button>
                        </div>
                    </div>
                </div>

                <Link href="/" className="back-link">
                    ← Volver al inicio
                </Link>
            </div>

            <style jsx>{`
        .login-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
        }

        .login-bg {
          position: absolute;
          inset: 0;
          z-index: 0;
        }

        .login-gradient {
          position: absolute;
          inset: 0;
          background: radial-gradient(ellipse at top, rgba(212, 168, 85, 0.1) 0%, transparent 50%);
        }

        .login-container {
          position: relative;
          z-index: 10;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: var(--space-lg);
          width: 100%;
          max-width: 420px;
        }

        .login-logo {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          font-size: 1.75rem;
          font-weight: 700;
          margin-bottom: var(--space-xl);
          text-decoration: none;
          color: var(--text-primary);
        }

        .logo-icon {
          font-size: 2.5rem;
        }

        .login-card {
          width: 100%;
          padding: var(--space-xl);
        }

        .login-card h1 {
          text-align: center;
          margin-bottom: var(--space-sm);
        }

        .alert {
          padding: var(--space-md);
          border-radius: var(--radius-md);
          margin-bottom: var(--space-lg);
        }

        .alert-error {
          background: var(--error-bg);
          color: var(--error);
          border: 1px solid var(--error);
        }

        .demo-credentials {
          border-top: 1px solid var(--border-color);
          margin-top: var(--space-lg);
          padding-top: var(--space-md);
        }

        .demo-buttons {
          display: flex;
          justify-content: center;
          gap: var(--space-sm);
          flex-wrap: wrap;
        }

        .back-link {
          margin-top: var(--space-lg);
          color: var(--text-muted);
          font-size: 0.9rem;
        }

        .back-link:hover {
          color: var(--accent-gold);
        }
      `}</style>
        </main>
    );
}
