import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const stored = localStorage.getItem('eco_user');
        if (stored) setUser(JSON.parse(stored));
        setLoading(false);
    }, []);

    const signIn = (userData, token) => {
        localStorage.setItem('eco_token', token);
        localStorage.setItem('eco_user', JSON.stringify(userData));
        setUser(userData);
    };

    const signOut = () => {
        localStorage.removeItem('eco_token');
        localStorage.removeItem('eco_user');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
