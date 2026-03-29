import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/Toast';
import { Select } from '../components/Select';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { maskCurrency, maskPhone } from '../utils/masks';
import { ExternalLink, Filter, Search, RefreshCw, Image as ImageIcon, X } from 'lucide-react';
import './AdminDashboard.css';

export const AdminDashboard = () => {
    const { addToast } = useToast();
    const { isConfigured } = useAuth();
    const [leads, setLeads] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedLead, setSelectedLead] = useState(null);

    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [lojaFilter, setLojaFilter] = useState('');

    const fetchLeads = async () => {
        setIsLoading(true);

        if (!isConfigured) {
            setTimeout(() => {
                setLeads([
                    { id: 1, created_at: new Date().toISOString(), nome_cliente: 'Maria Oliveira (SIMULAÇÃO)', telefone: '(11) 98888-7777', endereco: 'Rua das Flores, 123', loja: 'Colombo Centro', modelo_sofa: 'Retrátil', quantidade_lugares: 3, status: 'Novo', foto_url: null },
                    { id: 2, created_at: new Date(Date.now() - 86400000).toISOString(), nome_cliente: 'João Silva (SIMULAÇÃO)', telefone: '(11) 91111-2222', endereco: 'Av. Brasil, 1000 - Centro', loja: 'Casas Bahia Centro', modelo_sofa: 'Sofá Cama', quantidade_lugares: 2, status: 'Agendado', foto_url: 'https://via.placeholder.com/150' },
                    { id: 3, created_at: new Date(Date.now() - 172800000).toISOString(), nome_cliente: 'Ana Costa (SIMULAÇÃO)', telefone: '(41) 99999-0000', endereco: 'Rua do Comércio, S/N', loja: 'Colombo Shopping', modelo_sofa: 'Fixo L', quantidade_lugares: 5, status: 'Finalizado', foto_url: null }
                ]);
                setIsLoading(false);
            }, 600);
            return;
        }

        try {
            let query = supabase
                .from('leads')
                .select('*')
                .order('created_at', { ascending: false });

            if (statusFilter) query = query.eq('status', statusFilter);
            if (lojaFilter) query = query.eq('loja', lojaFilter);

            const { data, error } = await query;
            if (error) throw error;

            setLeads(data || []);
        } catch (error) {
            console.error(error);
            addToast({ type: 'error', title: 'Erro', message: 'Falha ao buscar leads.' });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchLeads();
    }, [statusFilter, lojaFilter]);

    const handleUpdateStatus = async (id, newStatus) => {
        if (!isConfigured) {
            setLeads(leads.map(lead => lead.id === id ? { ...lead, status: newStatus } : lead));
            addToast({ type: 'success', title: 'Atualizado (Simulação)', message: 'Status alterado localmente.' });
            return;
        }

        try {
            const { error } = await supabase
                .from('leads')
                .update({ status: newStatus })
                .eq('id', id);

            if (error) throw error;

            addToast({ type: 'success', title: 'Atualizado', message: 'Status alterado com sucesso.' });
            setLeads(leads.map(lead => lead.id === id ? { ...lead, status: newStatus } : lead));
        } catch (error) {
            addToast({ type: 'error', title: 'Erro', message: 'Falha ao atualizar status.' });
        }
    };

    const statusOptions = [
        { value: 'Novo', label: 'Novo' },
        { value: 'Contatado', label: 'Contatado' },
        { value: 'Agendado', label: 'Agendado' },
        { value: 'Finalizado', label: 'Finalizado' },
        { value: 'Perdido', label: 'Perdido' }
    ];

    const getStatusBadgeClass = (status) => {
        switch (status) {
            case 'Novo': return 'badge-info';
            case 'Agendado': return 'badge-primary';
            case 'Contatado': return 'badge-warning';
            case 'Finalizado': return 'badge-success';
            case 'Perdido': return 'badge-error';
            default: return 'badge-neutral';
        }
    };

    const filteredLeads = leads.filter(lead => {
        if (!searchTerm) return true;
        const term = searchTerm.toLowerCase();
        return (
            lead.nome_cliente.toLowerCase().includes(term) ||
            lead.telefone.includes(term) ||
            lead.modelo_sofa.toLowerCase().includes(term)
        );
    });

    return (
        <div className="admin-container">
            <div className="admin-header">
                <div>
                    <h1>Gestão de Leads</h1>
                    <p>Acompanhe e feche serviços de higienização</p>
                </div>
                <Button onClick={fetchLeads} variant="outline" size="sm" icon={RefreshCw}>
                    Atualizar
                </Button>
            </div>

            <div className="admin-filters">
                <div className="filter-search">
                    <Search className="filter-icon" size={18} />
                    <Input
                        placeholder="Buscar por nome, telefone..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="filter-group">
                    <Filter size={18} className="text-muted" />
                    <Select
                        name="statusFilter"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        options={[...statusOptions]}
                    />
                </div>

                <div className="filter-group">
                    <Select
                        name="lojaFilter"
                        value={lojaFilter}
                        onChange={(e) => setLojaFilter(e.target.value)}
                        options={[
                            { value: 'Colombo Centro', label: 'Colombo - Centro' },
                            { value: 'Colombo Shopping', label: 'Colombo - Shopping' },
                            { value: 'Casas Bahia Centro', label: 'Casas Bahia - Centro' },
                        ]}
                    />
                </div>

                {(statusFilter || lojaFilter) && (
                    <Button variant="text" size="sm" onClick={() => { setStatusFilter(''); setLojaFilter(''); }}>
                        Limpar Filtros
                    </Button>
                )}
            </div>

            <div className="table-card">
                {isLoading ? (
                    <div className="table-loading">Carregando dados...</div>
                ) : filteredLeads.length === 0 ? (
                    <div className="table-empty">
                        Nenhum lead encontrado com os filtros atuais.
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="leads-table">
                            <thead>
                                <tr>
                                    <th>Data</th>
                                    <th>Cliente</th>
                                    <th>Contato</th>
                                    <th>Sofá & Loja</th>
                                    <th>Status</th>
                                    <th>Ações</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredLeads.map((lead) => (
                                    <tr key={lead.id} onClick={(e) => {
                                        // prevent modal if clicking on select or link
                                        if (e.target.tagName !== 'SELECT' && e.target.tagName !== 'A' && e.target.tagName !== 'path' && e.target.tagName !== 'svg' && e.target.tagName !== 'OPTION') {
                                            setSelectedLead(lead);
                                        }
                                    }}>
                                        <td className="whitespace-nowrap">
                                            {new Date(lead.created_at).toLocaleDateString('pt-BR')}
                                        </td>
                                        <td>
                                            <div className="font-semibold">{lead.nome_cliente}</div>
                                        </td>
                                        <td>
                                            <a href={`https://wa.me/55${lead.telefone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="flex items-center gap-1">
                                                {lead.telefone}
                                                <ExternalLink size={14} />
                                            </a>
                                        </td>
                                        <td>
                                            <div className="text-sm">
                                                <span className="font-semibold block">{lead.modelo_sofa} ({lead.quantidade_lugares}L)</span>
                                                <span className="text-muted text-xs">{lead.loja}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <select
                                                className={`status-select badge ${getStatusBadgeClass(lead.status)}`}
                                                value={lead.status}
                                                onClick={(e) => e.stopPropagation()}
                                                onChange={(e) => handleUpdateStatus(lead.id, e.target.value)}
                                            >
                                                {statusOptions.map(opt => (
                                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td>
                                            {lead.foto_url ? (
                                                <button onClick={(e) => { e.stopPropagation(); setSelectedLead(lead); }} className="btn btn-outline btn-sm font-semibold text-xs py-1 px-2" title="Ver Detalhes">
                                                    <ImageIcon size={14} /> Ver
                                                </button>
                                            ) : (
                                                <span className="text-muted text-xs italic">Sem foto</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Lead Details Modal */}
            {selectedLead && (
                <div className="modal-overlay" onClick={() => setSelectedLead(null)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Detalhes do Lead</h2>
                            <button className="modal-close-btn" onClick={() => setSelectedLead(null)}>
                                <span style={{ fontSize: '1.5rem', lineHeight: 1 }}>&times;</span>
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="modal-info-column">
                                <div className="info-block" style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '1rem' }}>
                                    <h3>Cliente</h3>
                                    <p style={{ fontSize: '1.25rem', color: 'var(--primary)', marginBottom: '0.25rem' }}>{selectedLead.nome_cliente}</p>
                                    <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                                        <div>
                                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Telefone</span>
                                            <p><a href={`https://wa.me/55${selectedLead.telefone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>{selectedLead.telefone} <ExternalLink size={14} /></a></p>
                                        </div>
                                        {selectedLead.email && (
                                            <div>
                                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>E-mail</span>
                                                <p>{selectedLead.email}</p>
                                            </div>
                                        )}
                                    </div>
                                    <div style={{ marginTop: '0.5rem' }}>
                                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Endereço Completo</span>
                                        <p>{selectedLead.endereco}</p>
                                    </div>
                                </div>

                                <div className="info-block" style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '1rem' }}>
                                    <h3>Informações do Sofá</h3>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                                        <div>
                                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Modelo</span>
                                            <p>{selectedLead.modelo_sofa}</p>
                                        </div>
                                        <div>
                                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Lugares</span>
                                            <p>{selectedLead.quantidade_lugares} Lugares</p>
                                        </div>
                                        <div>
                                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Cor</span>
                                            <p>{selectedLead.cor_sofa}</p>
                                        </div>
                                    </div>
                                    <div style={{ marginTop: '0.5rem' }}>
                                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Valor da Venda do Sofá</span>
                                        <p style={{ fontWeight: 600 }}>R$ {(selectedLead.valor_sofa || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                    </div>
                                </div>

                                <div className="info-block">
                                    <h3>Origem & Status</h3>
                                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                        <div>
                                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Loja</span>
                                            <p>{selectedLead.loja}</p>
                                        </div>
                                        <div>
                                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Data Cadastro</span>
                                            <p>{new Date(selectedLead.created_at).toLocaleString('pt-BR')}</p>
                                        </div>
                                    </div>
                                    <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <span style={{ fontWeight: 500 }}>Status Atual:</span>
                                        <span className={`badge ${getStatusBadgeClass(selectedLead.status)}`} style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}>{selectedLead.status}</span>
                                    </div>
                                </div>

                                {selectedLead.observacoes && (
                                    <div className="info-block" style={{ marginTop: 'auto', backgroundColor: 'var(--warning-bg)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                                        <h3 style={{ color: 'var(--warning-text)' }}>Observações</h3>
                                        <p style={{ color: 'var(--warning-text)', fontWeight: 400 }}>{selectedLead.observacoes}</p>
                                    </div>
                                )}
                            </div>

                            <div className="modal-photo-column">
                                <div className="info-block">
                                    <h3>Foto do Sofá</h3>
                                    <div className="modal-photo-wrapper">
                                        {selectedLead.foto_url ? (
                                            <img src={selectedLead.foto_url} alt="Foto do Sofá" className="modal-photo-img" />
                                        ) : (
                                            <div className="modal-no-photo">
                                                <ImageIcon size={48} style={{ opacity: 0.5 }} />
                                                <p>Nenhuma foto anexada pelo vendedor.</p>
                                            </div>
                                        )}
                                    </div>
                                    {selectedLead.foto_url && (
                                        <a
                                            href={selectedLead.foto_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="btn btn-outline"
                                            style={{ marginTop: '1rem', width: '100%', display: 'flex', justifyContent: 'center', gap: '0.5rem' }}
                                        >
                                            <ExternalLink size={18} /> Abrir Foto Original
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
