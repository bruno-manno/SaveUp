import React, { useState, useEffect } from 'react';
import { getNotificationSettings, updateNotificationSettings } from '../api';
import { FaBell, FaQuestionCircle } from 'react-icons/fa';

/**
 * Componente de Configurações
 * Permite visualizar e editar as configurações do usuário
 */
function Configuracoes() {
    const [configuracoes, setConfiguracoes] = useState({
        receber_notificacoes: true,
        dias_antecedencia_notificacao: 7,
        receber_notificacoes_email: true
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
                receber_notificacoes: data.receber_notificacoes === 1 || data.receber_notificacoes === true,
                dias_antecedencia_notificacao: parseInt(data.dias_antecedencia_notificacao) || 0,
                receber_notificacoes_email: data.receber_notificacoes_email === 1 || data.receber_notificacoes_email === true
            }));
        } catch (error) {
            // console.error('Erro ao carregar configurações:', error);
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

        const settingsToSave = {
            receber_notificacoes: configuracoes.receber_notificacoes,
            dias_antecedencia_notificacao: parseInt(configuracoes.dias_antecedencia_notificacao),
            receber_notificacoes_email: configuracoes.receber_notificacoes_email
        };

        // console.log('Enviando configurações para o backend:', settingsToSave);

        try {
            await updateNotificationSettings(settingsToSave);
            setSucesso('Configurações atualizadas com sucesso!');
            // Auto-hide success message after 3 seconds
            setTimeout(() => {
                setSucesso('');
            }, 3000);
        } catch (error) {
            // console.error('Erro ao salvar configurações:', error);
            // Attempt to parse error message from backend if available
            const errorMessage = error.message || 'Erro desconhecido ao salvar configurações.';
            setErro(`Erro ao salvar configurações: ${errorMessage}`);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        carregarConfiguracoes();
    }, []);

    if (isLoading) {
        return (
            <div className="settings-container">
                <div className="settings-section">
                    <h2 className="settings-section-title">Carregando configurações...</h2>
                </div>
            </div>
        );
    }

    return (
        <div className="settings-container">
            <h1 className="page-title">Configurações</h1>
            
            {erro && <div className="settings-message error">{erro}</div>}

            <form onSubmit={salvarConfiguracoes}>
                <div className="settings-section">
                    <h2 className="settings-section-title">
                        <FaBell className="settings-icon" /> Notificações
                    </h2>
                    <div className="settings-group">
                        <div className="settings-option">
                            <label>
                                <input
                                    type="checkbox"
                                    checked={configuracoes.receber_notificacoes_email}
                                    onChange={(e) => setConfiguracoes({
                                        ...configuracoes,
                                        receber_notificacoes_email: e.target.checked
                                    })}
                                />
                                Receber notificações por email
                                <div className="tooltip-container">
                                    <FaQuestionCircle className="tooltip-icon" />
                                    <div className="tooltip">
                                        Você receberá um email no final do mês com um resumo das assinaturas que vencerão no próximo mês.
                                    </div>
                                </div>
                            </label>
                        </div>
                        <div className="settings-option">
                            <label>
                                <input
                                    type="checkbox"
                                    checked={configuracoes.receber_notificacoes}
                                    onChange={(e) => setConfiguracoes({
                                        ...configuracoes,
                                        receber_notificacoes: e.target.checked
                                    })}
                                />
                                Receber notificações no sistema
                            </label>
                        </div>
                        <div className="settings-option">
                            <label>
                                Dias de antecedência para notificação no sistema
                                <input
                                    type="number"
                                    min="0"
                                    max="30"
                                    value={configuracoes.dias_antecedencia_notificacao}
                                    onChange={(e) => setConfiguracoes({
                                        ...configuracoes,
                                        dias_antecedencia_notificacao: parseInt(e.target.value) || 0
                                    })}
                                    disabled={!configuracoes.receber_notificacoes && !configuracoes.receber_notificacoes_email}
                                />
                            </label>
                        </div>
                    </div>
                </div>

                <div className="settings-actions">
                    {sucesso && <div className="settings-message success">{sucesso}</div>}
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Salvando...' : 'Salvar Configurações'}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default Configuracoes;
