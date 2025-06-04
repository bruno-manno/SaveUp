import React, { useState, useEffect } from 'react';
import { getNotificationSettings, updateNotificationSettings } from '../api';

/**
 * Componente de Configurações
 * Permite visualizar e editar as configurações do usuário
 */
function Configuracoes() {
    const [configuracoes, setConfiguracoes] = useState({
        receber_notificacoes: true,
        dias_antecedencia_notificacao: 7,
        tema: 'claro',
        idioma: 'pt-BR'
    });
    const [erro, setErro] = useState('');
    const [sucesso, setSucesso] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const carregarConfiguracoes = async () => {
        setErro('');
        setIsLoading(true);
        try {
            const data = await getNotificationSettings();
            setConfiguracoes(prevConfig => ({
                ...prevConfig,
                ...data
            }));
        } catch (error) {
            setErro('Erro ao carregar configurações. Tente novamente.');
        } finally {
            setIsLoading(false);
        }
    };

    const salvarConfiguracoes = async (e) => {
        e.preventDefault();
        setErro('');
        setSucesso('');
        setIsLoading(true);
        try {
            await updateNotificationSettings({
                receber_notificacoes: configuracoes.receber_notificacoes,
                dias_antecedencia_notificacao: configuracoes.dias_antecedencia_notificacao
            });
            setSucesso('Configurações atualizadas com sucesso!');
        } catch (error) {
            setErro('Erro ao salvar configurações. Tente novamente.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        carregarConfiguracoes();
    }, []);

    if (isLoading) {
        return (
            <div className="container">
                <div className="card">
                    <h2 className="card-header">Carregando configurações...</h2>
                </div>
            </div>
        );
    }

    return (
        <div className="container">
            <h1 className="page-title">Configurações</h1>
            {erro && <div className="error-message">{erro}</div>}
            {sucesso && <div className="success-message">{sucesso}</div>}

            <div className="card">
                <h2 className="card-header">Preferências do Usuário</h2>
                <form onSubmit={salvarConfiguracoes}>
                    <div className="form-section">
                        <h3 className="form-section-title">Notificações</h3>
                        <div className="form-group">
                            <label className="form-label">
                                <input
                                    type="checkbox"
                                    checked={configuracoes.receber_notificacoes}
                                    onChange={(e) => setConfiguracoes({
                                        ...configuracoes,
                                        receber_notificacoes: e.target.checked
                                    })}
                                />
                                Receber notificações
                            </label>
                        </div>
                        <div className="form-group">
                            <label className="form-label">
                                Dias de antecedência para notificação
                                <input
                                    type="number"
                                    min="0"
                                    max="30"
                                    className="form-input"
                                    value={configuracoes.dias_antecedencia_notificacao}
                                    onChange={(e) => setConfiguracoes({
                                        ...configuracoes,
                                        dias_antecedencia_notificacao: parseInt(e.target.value) || 0
                                    })}
                                    disabled={!configuracoes.receber_notificacoes}
                                />
                            </label>
                        </div>
                    </div>

                    <div className="form-section">
                        <h3 className="form-section-title">Aparência</h3>
                        <div className="form-group">
                            <label className="form-label">Tema</label>
                            <select
                                className="form-input"
                                value={configuracoes.tema}
                                onChange={(e) => setConfiguracoes({
                                    ...configuracoes,
                                    tema: e.target.value
                                })}
                            >
                                <option value="claro">Claro</option>
                                <option value="escuro">Escuro</option>
                            </select>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Salvando...' : 'Salvar Configurações'}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default Configuracoes;
