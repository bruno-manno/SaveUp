import React, { useState, useEffect } from 'react';
import { getSugestoesIA, generateDynamicSuggestions, getRelatorioCompleto, listarAssinaturas } from '../api';

/**
 * Componente de Sugestões de IA
 * Exibe sugestões inteligentes para economia baseadas nos dados do usuário
 */
function Notificacoes() {
    const [sugestoes, setSugestoes] = useState([]);
    const [erro, setErro] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);

    const carregarSugestoes = async () => {
        setErro('');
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
                detalhesAssinaturas: assinaturasDoUsuario
            };
            const novasSugestoes = await generateDynamicSuggestions(dataToSend);
            
            setSugestoes(novasSugestoes);
        } catch (error) {
            setErro('Erro ao carregar sugestões. Tente novamente.');
            console.error('Erro:', error);
        } finally {
            setIsLoading(false);
            setIsGenerating(false);
        }
    };

    useEffect(() => {
        carregarSugestoes();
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

            <div className="card">
                {sugestoes.length === 0 ? (
                    <p className="card-subheader">Nenhuma sugestão disponível no momento.</p>
                ) : (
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
                )}
                <button 
                    className="btn btn-primary" 
                    onClick={carregarSugestoes}
                    style={{ marginTop: '1rem' }}
                >
                    Atualizar Sugestões
                </button>
            </div>
        </div>
    );
}

export default Notificacoes;
