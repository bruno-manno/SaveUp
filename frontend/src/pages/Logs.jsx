import React, { useState, useEffect } from 'react';
import { getLogAssinatura } from '../api';

/**
 * Componente de Histórico de Assinaturas
 * Exibe o histórico completo de alterações nas assinaturas
 */
function LogAssinatura() {
    const [logs, setLogs] = useState([]);
    const [erro, setErro] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const carregarHistorico = async () => {
        setErro('');
        setIsLoading(true);
        try {
            const data = await getLogAssinatura();
            setLogs(data);
        } catch (error) {
            setErro('Erro ao carregar histórico de assinaturas. Tente novamente.');
            setLogs([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        carregarHistorico();
    }, []);

    if (isLoading) {
        return (
            <div className="container">
                <div className="card">
                    <h2 className="card-header">Carregando histórico de assinaturas...</h2>
                </div>
            </div>
        );
    }

    return (
        <div className="container">
            <h1 className="page-title">Histórico de Assinaturas</h1>
            {erro && <div className="error-message">{erro}</div>}

            <div className="card">
                <h2 className="card-header">Histórico de Alterações</h2>
                {logs.length === 0 ? (
                    <p className="card-subheader">Nenhum registro encontrado.</p>
                ) : (
                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Data</th>
                                    <th>Assinatura</th>
                                    <th>Ação</th>
                                    <th>Detalhes</th>
                                </tr>
                            </thead>
                            <tbody>
                                {logs.map((log) => (
                                    <tr key={log.id}>
                                        <td>{new Date(log.data).toLocaleString('pt-BR')}</td>
                                        <td>{log.nome_assinatura}</td>
                                        <td>
                                            <span className={`status-badge ${log.acao.toLowerCase()}`}>
                                                {log.acao}
                                            </span>
                                        </td>
                                        <td>{log.detalhes}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default LogAssinatura; 