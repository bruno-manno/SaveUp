import React, { useState, useEffect } from 'react';
import { getNotificationSettings, updateNotificationSettings } from '../api';
import { FaBell, FaPalette, FaLanguage } from 'react-icons/fa';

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
                // Ensure boolean for receber_notificacoes from backend
                receber_notificacoes: data.receber_notificacoes === 1 || data.receber_notificacoes === true,
                dias_antecedencia_notificacao: parseInt(data.dias_antecedencia_notificacao) || 0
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
            dias_antecedencia_notificacao: parseInt(configuracoes.dias_antecedencia_notificacao) // Ensure integer before sending
        };

        // console.log('Sending settings to backend:', settingsToSave);

        try {
            await updateNotificationSettings(settingsToSave);
            setSucesso('Configurações atualizadas com sucesso!');
            // Auto-hide success message after 3 seconds
            setTimeout(() => setSucesso(''), 3000);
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
                                    checked={configuracoes.receber_notificacoes}
                                    onChange={(e) => setConfiguracoes({
                                        ...configuracoes,
                                        receber_notificacoes: e.target.checked
                                    })}
                                />
                                Receber notificações
                            </label>
                        </div>
                        <div className="settings-option">
                            <label>
                                Dias de antecedência para notificação
                                <input
                                    type="number"
                                    min="0"
                                    max="30"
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
                </div>

                <div className="settings-section">
                    <h2 className="settings-section-title">
                        <FaPalette className="settings-icon" /> Aparência
                    </h2>
                    <div className="settings-group">
                        <div className="settings-option">
                            <label>
                                Tema
                                <select
                                    value={configuracoes.tema}
                                    onChange={(e) => setConfiguracoes({
                                        ...configuracoes,
                                        tema: e.target.value
                                    })}
                                >
                                    <option value="claro">Claro</option>
                                    <option value="escuro">Escuro</option>
                                </select>
                            </label>
                        </div>
                    </div>
                </div>

                <div className="settings-section">
                    <h2 className="settings-section-title">
                        <FaLanguage className="settings-icon" /> Idioma
                    </h2>
                    <div className="settings-group">
                        <div className="settings-option">
                            <label>
                                Idioma do sistema
                                <select
                                    value={configuracoes.idioma}
                                    onChange={(e) => setConfiguracoes({
                                        ...configuracoes,
                                        idioma: e.target.value
                                    })}
                                >
                                    <option value="pt-BR">Português (Brasil)</option>
                                    <option value="en-US">English (US)</option>
                                    <option value="es">Español</option>
                                </select>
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
