// src/context/AuthContext.jsx
import React, { createContext, useState, useContext } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    // Default to OPERATOR role for base intake flows
    const [user, setUser] = useState({
        username: 'mohamed_operator',
        role: 'OPERATOR'
    });

    const switchRole = (newRole) => {
        const username = newRole === 'SUPERVISOR' ? 'fatma_supervisor' : 'mohamed_operator';
        setUser({ username, role: newRole });
    };

    return (
        <AuthContext.Provider value={{ user, switchRole }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);