import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { LogOut, LayoutDashboard } from 'lucide-react';
import { supabase } from '../services/supabase';
import { useAuth } from '../hooks/useAuth';
import { useToast } from './Toast';
import './Layout.css';

export const AppLayout = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();
    const { logoutDemo, isConfigured } = useAuth();

    const handleLogout = async () => {
        if (!isConfigured) {
            logoutDemo();
            navigate('/login');
            return;
        }

        try {
            const { error } = await supabase.auth.signOut();
            if (error) throw error;
            navigate('/login');
        } catch (error) {
            addToast({ type: 'error', title: 'Erro ao sair', message: error.message });
        }
    };

    return (
        <div className="layout-root">
            <header className="layout-header">
                <div className="layout-header-content container">
                    <div className="logo-area">
                        <LayoutDashboard className="logo-icon" />
                        <span className="logo-text">ACT Leads</span>
                        {!isConfigured && <span style={{ fontSize: '0.65rem', background: 'var(--warning)', color: 'white', padding: '2px 6px', borderRadius: '4px', marginLeft: '8px' }}>DEMO</span>}
                    </div>

                    <button onClick={handleLogout} className="btn-logout" title="Sair">
                        <LogOut size={20} />
                        <span className="logout-text">Sair</span>
                    </button>
                </div>
            </header>

            <main className="layout-main container">
                {/* Child routes will render here */}
                <Outlet />
            </main>
        </div>
    );
};
