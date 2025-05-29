import React, { useState, useEffect } from 'react';
import { criarAssinatura, atualizarAssinatura } from '../api';

export default function AssinaturaForm({ assinatura, onSuccess, onCancel }) {
    const [formData, setFormData] = useState({
        nome_assinatura: '',
        valor: '',
        vencimento: '',
        metodo_pagamento: 'CARTAO',
        frequencia: 'MENSAL',
        tipo: 'ENTRETENIMENTO',
        dependentes: 0,
        data_inicial: '',
        data_final: ''
    });
    const [erro, setErro] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (assinatura) {
            setFormData({
                ...assinatura,
                vencimento: new Date(assinatura.vencimento).toISOString().split('T')[0],
                data_inicial: assinatura.data_inicial ? new Date(assinatura.data_inicial).toISOString().split('T')[0] : '',
                data_final: assinatura.data_final ? new Date(assinatura.data_final).toISOString().split('T')[0] : ''
            });
        }
    }, [assinatura]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErro('');
        setIsLoading(true);

        try {
            if (assinatura) {
                await atualizarAssinatura(assinatura.id_assinatura, formData);
            } else {
                await criarAssinatura(formData);
            }
            setFormData({
                nome_assinatura: '',
                valor: '',
                vencimento: '',
                metodo_pagamento: 'CARTAO',
                frequencia: 'MENSAL',
                tipo: 'ENTRETENIMENTO',
                dependentes: 0,
                data_inicial: '',
                data_final: ''
            });
            if (onSuccess) onSuccess();
        } catch (error) {
            setErro('Erro ao salvar assinatura. Tente novamente.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="assinatura-form">
            {erro && <div className="error-message">{erro}</div>}
            
            <div className="form-group">
                <label className="form-label">Nome da Assinatura</label>
                <input
                    type="text"
                    name="nome_assinatura"
                    value={formData.nome_assinatura}
                    onChange={handleChange}
                    className="form-input"
                    required
                />
            </div>

            <div className="form-group">
                <label className="form-label">Valor</label>
                <input
                    type="number"
                    name="valor"
                    value={formData.valor}
                    onChange={handleChange}
                    className="form-input"
                    step="0.01"
                    required
                />
            </div>

            <div className="form-group">
                <label className="form-label">Data de Vencimento</label>
                <input
                    type="date"
                    name="vencimento"
                    value={formData.vencimento}
                    onChange={handleChange}
                    className="form-input"
                    required
                />
            </div>

            <div className="form-group">
                <label className="form-label">Método de Pagamento</label>
                <select
                    name="metodo_pagamento"
                    value={formData.metodo_pagamento}
                    onChange={handleChange}
                    className="form-input"
                    required
                >
                    <option value="CARTAO">Cartão de Crédito</option>
                    <option value="DEBITO">Débito Automático</option>
                    <option value="BOLETO">Boleto</option>
                    <option value="PIX">PIX</option>
                </select>
            </div>

            <div className="form-group">
                <label className="form-label">Frequência</label>
                <select
                    name="frequencia"
                    value={formData.frequencia}
                    onChange={handleChange}
                    className="form-input"
                    required
                >
                    <option value="MENSAL">Mensal</option>
                    <option value="TRIMESTRAL">Trimestral</option>
                    <option value="SEMESTRAL">Semestral</option>
                    <option value="ANUAL">Anual</option>
                    <option value="PERSONALIZADO">Personalizado</option>
                </select>
            </div>

            {formData.frequencia === 'PERSONALIZADO' && (
                <>
                    <div className="form-group">
                        <label className="form-label">Data Inicial</label>
                        <input
                            type="date"
                            name="data_inicial"
                            value={formData.data_inicial}
                            onChange={handleChange}
                            className="form-input"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Data Final</label>
                        <input
                            type="date"
                            name="data_final"
                            value={formData.data_final}
                            onChange={handleChange}
                            className="form-input"
                            required
                        />
                    </div>
                </>
            )}

            <div className="form-group">
                <label className="form-label">Tipo</label>
                <select
                    name="tipo"
                    value={formData.tipo}
                    onChange={handleChange}
                    className="form-input"
                    required
                >
                    <option value="ENTRETENIMENTO">Entretenimento</option>
                    <option value="PRODUTIVIDADE">Produtividade</option>
                    <option value="EDUCACAO">Educação</option>
                    <option value="SAUDE">Saúde</option>
                    <option value="OUTROS">Outros</option>
                </select>
            </div>

            <div className="form-group">
                <label className="form-label">Número de Dependentes</label>
                <input
                    type="number"
                    name="dependentes"
                    value={formData.dependentes}
                    onChange={handleChange}
                    className="form-input"
                    min="0"
                    required
                />
            </div>

            <div className="form-actions">
                {onCancel && (
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={onCancel}
                        disabled={isLoading}
                    >
                        Cancelar
                    </button>
                )}
                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isLoading}
                >
                    {isLoading ? 'Salvando...' : assinatura ? 'Atualizar' : 'Adicionar'}
                </button>
            </div>
        </form>
    );
}
