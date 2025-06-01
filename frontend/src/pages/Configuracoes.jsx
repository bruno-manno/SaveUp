import React, { useState, useEffect } from 'react';
import { getConfiguracoes, updateConfiguracao } from '../api';

/**
 * Componente de Configurações
 * Permite visualizar e editar as configurações globais do sistema
 */
function Configuracoes() {
    const [configuracoes, setConfiguracoes] = useState({
        notificacoes: true,
        tema: 'claro',
        idioma: 'pt-BR',
        email: '',
        telefone: ''
    });
    const [erro, setErro] = useState('');
    const [sucesso, setSucesso] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const carregarConfiguracoes = async () => {
        setErro('');
        setIsLoading(true);
        try {
            const data = await getConfiguracoes();
            setConfiguracoes(data);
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
            // Update each configuration individually
            for (const [chave, valor] of Object.entries(configuracoes)) {
                await updateConfiguracao(chave, valor);
            }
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
                                    checked={configuracoes.notificacoes}
                                    onChange={(e) => setConfiguracoes({
                                        ...configuracoes,
                                        notificacoes: e.target.checked
                                    })}
                                />
                                Receber notificações por email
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

                    <div className="form-section">
                        <h3 className="form-section-title">Contato</h3>
                        <div className="form-group">
                            <label className="form-label">Email</label>
                            <input
                                type="email"
                                className="form-input"
                                value={configuracoes.email}
                                onChange={(e) => setConfiguracoes({
                                    ...configuracoes,
                                    email: e.target.value
                                })}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Telefone</label>
                            <input
                                type="tel"
                                className="form-input"
                                value={configuracoes.telefone}
                                onChange={(e) => setConfiguracoes({
                                    ...configuracoes,
                                    telefone: e.target.value
                                })}
                            />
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
