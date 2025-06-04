import React, { useState, useEffect } from 'react';
import { getSugestoesIA } from '../api';

/**
 * Componente de Sugestões de IA
 * Exibe sugestões inteligentes para economia baseadas nos dados do usuário
 */
function Notificacoes() {
    const [sugestoes, setSugestoes] = useState([]);
    const [erro, setErro] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const carregarSugestoes = async () => {
        setErro('');
        setIsLoading(true);
        try {
            const data = await getSugestoesIA();
            setSugestoes(data);
        } catch (error) {
            setErro('Erro ao carregar sugestões. Tente novamente.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        carregarSugestoes();
    }, []);

    if (isLoading) {
        return (
            <div className="container">
                <div className="card">
                    <h2 className="card-header">Carregando sugestões...</h2>
                </div>
            </div>
        );
    }

    return (
        <div className="container">
            <h1 className="page-title">Sugestões Inteligentes</h1>
            {erro && <div className="error-message">{erro}</div>}

            <div className="card">
                <h2 className="card-header">Sugestões para Economia</h2>
                {sugestoes.length === 0 ? (
                    <p className="card-subheader">Nenhuma sugestão disponível no momento.</p>
                ) : (
                    <ul className="sugestoes-list">
                        {sugestoes.map((sugestao) => (
                            <li key={sugestao.id} className="sugestao-item">
                                <div className="sugestao-header">
                                    <h3>{sugestao.titulo}</h3>
                                    <span className="sugestao-potencial">
                                        Economia potencial: R$ {parseFloat(sugestao.economia_potencial).toFixed(2)}
                                    </span>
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
            </div>
        </div>
    );
}

export default Notificacoes;
