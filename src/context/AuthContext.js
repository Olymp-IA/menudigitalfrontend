"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        const token = localStorage.getItem("token");
        if (token) {
            try {
                const userData = await api.getMe();
                setUser(userData);
            } catch (error) {
                localStorage.removeItem("token");
                setUser(null);
            }
        }
        setLoading(false);
    };

    const login = async (username, password) => {
        const response = await api.login(username, password);
        localStorage.setItem("token", response.token);
        setUser(response.user);

        // Redirigir según rol
        switch (response.user.role) {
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

        return response;
    };

    const logout = () => {
        localStorage.removeItem("token");
        setUser(null);
        router.push("/login");
    };

    const value = {
        user,
        loading,
        login,
        logout,
        isAuthenticated: !!user,
        isAdmin: user?.role === "admin",
        isGarzon: user?.role === "garzon",
        isCocina: user?.role === "cocina",
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth debe usarse dentro de AuthProvider");
    }
    return context;
}

export default AuthContext;
