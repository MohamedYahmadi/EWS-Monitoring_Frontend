/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useContext } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    // Default to OPERATOR role for base intake flows
    const [user, setUser] = useState({
        username: 'mohamed_operator',
        role: 'OPERATOR'
    });

    const switchRole = (newRole) => {
        let username = 'mohamed_operator';
        if (newRole === 'SUPERVISOR') username = 'fatma_supervisor';
        if (newRole === 'ADMIN') username = 'chaouki_admin';
        setUser({ username, role: newRole });
    };

    return (
        <AuthContext.Provider value={{ user, switchRole }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);