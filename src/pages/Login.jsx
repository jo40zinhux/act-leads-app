import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { useToast } from '../components/Toast';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { useAuth } from '../hooks/useAuth';
import { Mail, Lock, LogIn } from 'lucide-react';
import './Login.css';

export const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const { addToast } = useToast();
    const { setDemoUser, isConfigured } = useAuth();

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!email || !password) {
            addToast({ type: 'error', title: 'Campos obrigatórios', message: 'Preencha email e senha.' });
            return;
        }

        setIsLoading(true);

        if (!isConfigured) {
            setTimeout(() => {
                const isAdmin = email.includes('admin') || email.includes('@act.com.br');
                setDemoUser(isAdmin ? 'admin' : 'vendedor');
                addToast({ type: 'info', title: 'Modo Demonstração', message: 'Sem banco configurado. Visualizador mockado ativo.' });
                navigate(isAdmin ? '/admin' : '/novo-lead');
                setIsLoading(false);
            }, 800);
            return;
        }

        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) throw error;

            addToast({ type: 'success', title: 'Login bem-sucedido', message: 'Bem-vindo de volta!' });

            if (email.endsWith('@act.com.br')) {
                navigate('/admin');
            } else {
                navigate('/novo-lead');
            }

        } catch (error) {
            addToast({
                type: 'error',
                title: 'Falha no login',
                message: error.message === 'Invalid login credentials'
                    ? 'Email ou senha incorretos'
                    : error.message
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">

                {!isConfigured && (
                    <div style={{ backgroundColor: 'var(--info)', color: 'white', padding: '0.75rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
                        <strong>Modo Visualização (Demo)</strong><br />
                        O banco de dados não foi configurado. Qualquer e-mail ou senha funcionará. Para ver a tela do Admin, digite "admin" no e-mail.
                    </div>
                )}

                <div className="login-header">
                    <div className="login-logo">
                        <LogIn size={32} />
                    </div>
                    <h1>ACT Leads</h1>
                    <p>Faça login para continuar</p>
                </div>

                <form onSubmit={handleLogin} className="login-form">
                    <div className="input-with-icon">
                        <Mail className="input-icon" size={18} />
                        <Input
                            type="email"
                            name="email"
                            placeholder="Seu email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="input-with-icon">
                        <Lock className="input-icon" size={18} />
                        <Input
                            type="password"
                            name="password"
                            placeholder="Sua senha"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        fullWidth
                        isLoading={isLoading}
                    >
                        Entrar no Sistema
                    </Button>
                </form>
            </div>
        </div>
    );
};
