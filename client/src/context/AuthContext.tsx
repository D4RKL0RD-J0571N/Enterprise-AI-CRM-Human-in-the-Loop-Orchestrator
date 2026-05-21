import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

import { authEmitter } from '../lib/api';

interface User {
    username: string;
    role: 'admin' | 'operator';
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    login: (token: string, user: User) => void;
    logout: () => void;
    isAuthenticated: boolean;
    isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(localStorage.getItem('auth_token'));

    useEffect(() => {
        const savedUser = localStorage.getItem('auth_user');
        if (savedUser && token) {
            try {
                setUser(JSON.parse(savedUser));
            } catch (e) {
                console.error("Corrupted auth_user data, clearing session", e);
                localStorage.removeItem('auth_user');
                localStorage.removeItem('auth_token');
                setToken(null);
            }
        }
    }, [token]);

    const login = (newToken: string, newUser: User) => {
        setToken(newToken);
        setUser(newUser);
        localStorage.setItem('auth_token', newToken);
        localStorage.setItem('auth_user', JSON.stringify(newUser));
    };

    const logout = useCallback(() => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
    }, []);

    useEffect(() => {
        const handleLogout = () => {
            console.warn("Global 401 intercepted. Forcing logout.");
            logout();
        };
        authEmitter.addEventListener('logout', handleLogout);
        return () => authEmitter.removeEventListener('logout', handleLogout);
    }, [logout]);

    return (
        <AuthContext.Provider value={{
            user,
            token,
            login,
            logout,
            isAuthenticated: !!token,
            isAdmin: user?.role === 'admin'
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
