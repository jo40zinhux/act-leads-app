import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/Toast';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { CameraUpload } from '../components/CameraUpload';
import { maskPhone, maskCurrency, parseCurrency } from '../utils/masks';
import { Check, UploadCloud } from 'lucide-react';
import './NovoLead.css';

export const NovoLead = () => {
    const { user, isConfigured } = useAuth();
    const navigate = useNavigate();
    const { addToast } = useToast();

    const [isLoading, setIsLoading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    const [formData, setFormData] = useState({
        nome_cliente: '',
        telefone: '',
        endereco: '',
        email: '',
        loja: '',
        modelo_sofa: '',
        valor_sofa: '',
        quantidade_lugares: '',
        cor_sofa: '',
        observacoes: '',
        foto: null
    });

    const handleChange = (e) => {
        const { name, value } = e.target;

        // Apply masks
        let newValue = value;
        if (name === 'telefone') newValue = maskPhone(value);
        if (name === 'valor_sofa') newValue = maskCurrency(value);

        setFormData(prev => ({ ...prev, [name]: newValue }));
    };

    const uploadPhoto = async (file) => {
        if (!file) return null;

        const fileExt = file.name.split('.').pop() || 'jpg';
        const fileName = `${user.id}_${Date.now()}.${fileExt}`;
        const filePath = `leads/${fileName}`;

        setUploadProgress(50);
        const { data, error } = await supabase.storage
            .from('sofas')
            .upload(filePath, file);

        if (error) throw error;

        setUploadProgress(100);

        const { data: { publicUrl } } = supabase.storage
            .from('sofas')
            .getPublicUrl(filePath);

        return publicUrl;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setUploadProgress(10);

        if (!isConfigured) {
            let progress = 10;
            const interval = setInterval(() => {
                progress += 30;
                setUploadProgress(progress);
                if (progress >= 100) {
                    clearInterval(interval);
                    addToast({ type: 'success', title: 'Lead Simulado!', message: 'Nenhuma conexão com banco de dados detectada. Simulado com sucesso.' });
                    setFormData({
                        nome_cliente: '', telefone: '', endereco: '', email: '', loja: '',
                        modelo_sofa: '', valor_sofa: '', quantidade_lugares: '', cor_sofa: '',
                        observacoes: '', foto: null
                    });
                    setIsLoading(false);
                    setUploadProgress(0);
                }
            }, 400);
            return;
        }

        try {
            let foto_url = null;
            if (formData.foto) {
                foto_url = await uploadPhoto(formData.foto);
            }

            const leadData = {
                vendedor_id: user.id,
                nome_cliente: formData.nome_cliente,
                telefone: formData.telefone,
                endereco: formData.endereco,
                email: formData.email,
                loja: formData.loja,
                modelo_sofa: formData.modelo_sofa,
                valor_sofa: parseCurrency(formData.valor_sofa),
                quantidade_lugares: parseInt(formData.quantidade_lugares, 10),
                cor_sofa: formData.cor_sofa,
                observacoes: formData.observacoes,
                foto_url: foto_url,
                status: 'Novo'
            };

            const { error } = await supabase
                .from('leads')
                .insert([leadData]);

            if (error) throw error;

            addToast({ type: 'success', title: 'Sucesso!', message: 'Lead enviado com sucesso.' });

            // Reset form
            setFormData({
                nome_cliente: '', telefone: '', endereco: '', email: '', loja: '',
                modelo_sofa: '', valor_sofa: '', quantidade_lugares: '', cor_sofa: '',
                observacoes: '', foto: null
            });

        } catch (error) {
            console.error(error);
            addToast({ type: 'error', title: 'Erro ao salvar', message: error.message });
        } finally {
            setIsLoading(false);
            setUploadProgress(0);
        }
    };

    return (
        <div className="page-wrapper">
            <form onSubmit={handleSubmit} className="split-card-container">

                {/* Left Side - Client Data (White Background) */}
                <div className="split-card-left">
                    <h2>Dados do Cliente</h2>

                    <Input
                        label="Nome Completo"
                        name="nome_cliente"
                        value={formData.nome_cliente}
                        onChange={handleChange}
                        variant="underlined"
                        required
                    />

                    <div className="form-row">
                        <Input
                            label="Telefone (WhatsApp)"
                            name="telefone"
                            value={formData.telefone}
                            onChange={handleChange}
                            variant="underlined"
                            maxLength={15}
                            required
                        />
                        <Input
                            label="E-mail (opcional)"
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            variant="underlined"
                        />
                    </div>

                    <Input
                        label="Endereço Completo"
                        name="endereco"
                        value={formData.endereco}
                        onChange={handleChange}
                        variant="underlined"
                        required
                    />

                    <Select
                        label="Loja da Venda"
                        name="loja"
                        value={formData.loja}
                        onChange={handleChange}
                        variant="underlined"
                        options={[
                            { value: 'Colombo Centro', label: 'Colombo - Centro' },
                            { value: 'Colombo Shopping', label: 'Colombo - Shopping' },
                            { value: 'Casas Bahia Centro', label: 'Casas Bahia - Centro' },
                        ]}
                        required
                    />

                    <div style={{ marginTop: '2rem' }}>
                        <p className="text-muted" style={{ fontSize: '0.875rem', lineHeight: '1.6' }}>
                            Preencha os dados do cliente com atenção. As informações do sofá devem ser preenchidas no quadro ao lado antes de enviar o lead.
                        </p>
                    </div>
                </div>

                {/* Right Side - Sofa Data (Dark Theme Background) */}
                <div className="split-card-right theme-dark-form">
                    <h2>Dados do Sofá</h2>

                    <Input
                        label="Modelo do Sofá"
                        name="modelo_sofa"
                        value={formData.modelo_sofa}
                        onChange={handleChange}
                        variant="underlined"
                        required
                    />

                    <div className="form-row">
                        <Input
                            label="Valor (R$)"
                            name="valor_sofa"
                            value={formData.valor_sofa}
                            onChange={handleChange}
                            variant="underlined"
                            required
                        />
                        <Select
                            label="Lugares"
                            name="quantidade_lugares"
                            value={formData.quantidade_lugares}
                            onChange={handleChange}
                            variant="underlined"
                            options={[
                                { value: 1, label: '1 lugar' },
                                { value: 2, label: '2 lugares' },
                                { value: 3, label: '3 lugares' },
                                { value: 4, label: '4 lugares' },
                                { value: 5, label: '5 lugares' },
                                { value: 6, label: '6 lugares' }
                            ]}
                            required
                        />
                    </div>

                    <div className="form-row">
                        <Input
                            label="Cor Predominante"
                            name="cor_sofa"
                            value={formData.cor_sofa}
                            onChange={handleChange}
                            variant="underlined"
                            required
                        />
                        <Input
                            label="Observações Adicionais"
                            name="observacoes"
                            value={formData.observacoes}
                            onChange={handleChange}
                            variant="underlined"
                        />
                    </div>

                    <div style={{ marginTop: '1rem' }}>
                        <CameraUpload
                            value={formData.foto ? URL.createObjectURL(formData.foto) : null}
                            onChange={(file) => setFormData(prev => ({ ...prev, foto: file }))}
                        />
                    </div>

                    <div className="right-actions">

                        <label className="terms-row">
                            <input type="checkbox" required />
                            <span>
                                Confirmo que os dados informados são <a href="#">verdadeiros</a>.
                            </span>
                        </label>

                        {isLoading ? (
                            <div className="upload-status">
                                <UploadCloud size={18} /> Enviando dados ({uploadProgress}%)...
                            </div>
                        ) : (
                            <button type="submit" className="btn-pill" disabled={isLoading}>
                                Enviar Lead <Check size={18} />
                            </button>
                        )}

                    </div>
                </div>

            </form>
        </div>
    );
};
