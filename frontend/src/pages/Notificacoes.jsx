import React, { useState, useEffect } from 'react';
import { getSugestoesIA, generateDynamicSuggestions, getRelatorioCompleto, listarAssinaturas } from '../api';

/**
 * Componente de Sugestões de IA
 * Exibe sugestões inteligentes para economia baseadas nos dados do usuário
 */
function Notificacoes() {
    const [sugestoes, setSugestoes] = useState([]);
    const [erro, setErro] = useState('');
    const [warningMessage, setWarningMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [lastUpdate, setLastUpdate] = useState(null);

    const carregarSugestoes = async (force = false) => {
        setErro('');
        setWarningMessage('');
        setIsLoading(true);
        try {
            // Primeiro, obtém os dados do relatório para análise
            const relatorioData = await getRelatorioCompleto();
            
            // Obtém a lista completa de assinaturas do usuário
            const assinaturasDoUsuario = await listarAssinaturas();

            // Gera sugestões dinâmicas baseadas nos dados
            setIsGenerating(true);
            const dataToSend = {
                totalGasto: relatorioData.total,
                assinaturasPorTipo: relatorioData.porTipo,
                tendenciaMensal: relatorioData.tendenciaMensal,
                comparativoAnual: relatorioData.comparativoAnual,
                detalhesAssinaturas: assinaturasDoUsuario,
                force: force // Adiciona flag para forçar nova geração
            };
            const response = await generateDynamicSuggestions(dataToSend);
            
            // Se houver uma mensagem de erro, exibe-a
            if (response.message) {
                // setErro(response.message); // Decided not to use this for general messages
            }

            let sugestoesParaExibir = [];
            if (Array.isArray(response)) {
                sugestoesParaExibir = response;
            } else if (response.sugestoes && response.sugestoes.length > 0) {
                sugestoesParaExibir = response.sugestoes;
            } else if (response.sugestoesEstaticas && response.sugestoesEstaticas.length > 0) {
                sugestoesParaExibir = response.sugestoesEstaticas;
            }

            // console.log("Sugestões para exibir:", sugestoesParaExibir); // Removed this line
            
            if (sugestoesParaExibir.length === 0) {
                setWarningMessage(response.message || 'Nenhuma sugestão disponível no momento.');
                setSugestoes([]); // Ensure suggestions array is empty if none found
            } else {
                setSugestoes(sugestoesParaExibir);
                // If dynamic suggestions were returned, clear any warning that might have been about static only
                if (response.sugestoes && response.sugestoes.length > 0) {
                    setWarningMessage('');
                } else if (response.sugestoesEstaticas && response.sugestoesEstaticas.length > 0) {
                    // If only static suggestions are displayed, and no other message from backend, show a warning
                    setWarningMessage('Nenhuma sugestão dinâmica disponível no momento. Exibindo sugestões estáticas.');
                }
            }

            setLastUpdate(new Date());
        } catch (error) {
            setErro('Erro ao carregar sugestões. Tente novamente.');
            setWarningMessage('');
            console.error('Erro:', error);
        } finally {
            setIsLoading(false);
            setIsGenerating(false);
        }
    };

    // Carrega sugestões iniciais
    useEffect(() => {
        carregarSugestoes(false);
    }, []);

    if (isLoading) {
        return (
            <div className="container">
                <div className="card">
                    <h2 className="card-header">Carregando dados...</h2>
                </div>
            </div>
        );
    }

    if (isGenerating) {
        return (
            <div className="container">
                <div className="card">
                    <h2 className="card-header">Gerando sugestões personalizadas...</h2>
                    <p className="card-subheader">Analisando seus dados para criar recomendações úteis.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container">
            <h1 className="page-title">Sugestões Inteligentes</h1>
            {erro && <div className="error-message">{erro}</div>}
            {warningMessage && <div className="warning-message">{warningMessage}</div>}

            <div className="card">
                {sugestoes.length === 0 && !warningMessage ? (
                    <p className="card-subheader">Nenhuma sugestão disponível no momento.</p>
                ) : (
                    <>
                        <ul className="sugestoes-list">
                            {sugestoes.map((sugestao, index) => (
                                <li key={index} className="sugestao-item">
                                    <div className="sugestao-header">
                                        <h3>{sugestao.titulo}</h3>
                                        {sugestao.economia_potencial && (
                                            <span className="sugestao-potencial">
                                                Economia potencial: R$ {parseFloat(sugestao.economia_potencial).toFixed(2)}
                                            </span>
                                        )}
                                    </div>
                                    <p>{sugestao.descricao}</p>
                                    {sugestao.acao_recomendada && (
                                        <div className="sugestao-acao">
                                            <strong>Ação Recomendada:</strong> {sugestao.acao_recomendada}
                                        </div>
                                    )}
                                </li>
                            ))}
                        </ul>
                        {lastUpdate && (
                            <p className="last-update">
                                Última atualização: {lastUpdate.toLocaleString()}
                            </p>
                        )}
                        <div className="button-group">
                            <button 
                                className="btn btn-primary" 
                                onClick={() => carregarSugestoes(false)}
                                style={{ marginTop: '1rem' }}
                            >
                                Atualizar Sugestões
                            </button>
                            <button 
                                className="btn btn-secondary" 
                                onClick={() => carregarSugestoes(true)}
                                style={{ marginTop: '1rem', marginLeft: '1rem' }}
                            >
                                Forçar Nova Análise
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default Notificacoes;
