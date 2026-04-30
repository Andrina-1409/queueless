import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const email = localStorage.getItem('email');
        const role = localStorage.getItem('role');
        const name = localStorage.getItem('name');

        if (token && email) {
            setUser({ token, email, role, name });
        }
        setLoading(false);
    }, []);

    const login = (data) => {
        localStorage.setItem('token', data.token);
        localStorage.setItem('email', data.email);
        localStorage.setItem('role', data.role);
        localStorage.setItem('name', data.name || data.email.split('@')[0]);
        setUser({
            token: data.token,
            email: data.email,
            role: data.role,
            name: data.name || data.email,
        });
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('email');
        localStorage.removeItem('role');
        localStorage.removeItem('name');
        setUser(null);
    };

    const isAdmin = () => user?.role === 'ADMIN';
    const isLoggedIn = () => !!user;

    return (
        <AuthContext.Provider value={{ user, login, logout, isAdmin, isLoggedIn, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};