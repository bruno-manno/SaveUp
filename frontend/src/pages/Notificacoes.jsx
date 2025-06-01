import React, { useState, useEffect } from 'react';
import { getNotificacoes } from '../api';

/**
 * Componente de Notificações
 * Exibe todas as notificações do usuário com seus detalhes
 */
function Notificacoes() {
    // Estados para gerenciar notificações, erros e carregamento
    const [notificacoes, setNotificacoes] = useState([]);
    const [erro, setErro] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    /**
     * Carrega as notificações do usuário
     * Atualiza o estado com as notificações ou exibe erro em caso de falha
     */
    const carregarNotificacoes = async () => {
        setErro('');
        setIsLoading(true);
        try {
            const data = await getNotificacoes();
            setNotificacoes(data);
        } catch (error) {
            setErro('Erro ao carregar notificações. Tente novamente.');
        } finally {
            setIsLoading(false);
        }
    };

    // Carrega as notificações ao montar o componente
    useEffect(() => {
        carregarNotificacoes();
    }, []);

    if (isLoading) {
        return (
            <div className="container">
                <div className="card">
                    <h2 className="card-header">Carregando notificações...</h2>
                </div>
            </div>
        );
    }

    return (
        <div className="container">
            <h1 className="page-title">Notificações</h1>
            {erro && <div className="error-message">{erro}</div>}

            <div className="card">
                <h2 className="card-header">Suas Notificações</h2>
                {notificacoes.length === 0 ? (
                    <p className="card-subheader">Nenhuma notificação no momento.</p>
                ) : (
                    <ul className="notificacoes-list">
                        {notificacoes.map((notificacao) => (
                            <li key={notificacao.id} className="notificacao-item">
                                <div className="notificacao-header">
                                    <h3>{notificacao.titulo}</h3>
                                    <span className="notificacao-data">
                                        {new Date(notificacao.data).toLocaleDateString('pt-BR')}
                                    </span>
                                </div>
                                <p>{notificacao.mensagem}</p>
                                {notificacao.tipo === 'alerta' && (
                                    <div className="notificacao-alerta">
                                        <strong>Alerta:</strong> {notificacao.detalhes}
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
