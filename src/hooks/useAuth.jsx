import { useState, useEffect, createContext, useContext } from 'react';
import { supabase, isConfigured } from '../services/supabase';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
    const [session, setSession] = useState(null);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Fallback demo user injection
    const setDemoUser = (role) => {
        setUser({ id: 'demo-123', email: role === 'admin' ? 'demo@act.com.br' : 'vendedor@loja.com' });
    };

    const logoutDemo = () => setUser(null);

    useEffect(() => {
        if (!isConfigured) {
            setLoading(false);
            return;
        }

        // Get active session on mount
        supabase.auth.getSession().then(({ data: { session }, error }) => {
            if (!error) {
                setSession(session);
                setUser(session?.user ?? null);
            }
            setLoading(false);
        });

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            setUser(session?.user ?? null);
            setLoading(false);
        });

        return () => subscription?.unsubscribe();
    }, []);

    return (
        <AuthContext.Provider value={{ session, user, loading, setDemoUser, logoutDemo, isConfigured }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};
