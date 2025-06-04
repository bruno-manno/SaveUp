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
    const [sortConfig, setSortConfig] = useState({
        key: 'data_log',
        direction: 'desc'
    });

    const carregarHistorico = async () => {
        setErro('');
        setIsLoading(true);
        try {
            const data = await getLogAssinatura();
            console.log('API Response:', data);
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

    // Helper function to format date
    const formatDate = (dateString) => {
        if (!dateString) return 'Data inválida';
        
        console.log('Raw date string:', dateString);
        
        try {
            const date = new Date(dateString);
            console.log('Parsed date:', date);
            
            if (isNaN(date.getTime())) {
                console.log('Invalid date detected');
                return 'Data inválida';
            }
            
            const formattedDate = date.toLocaleString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
            
            console.log('Formatted date:', formattedDate);
            return formattedDate;
        } catch (error) {
            console.error('Error formatting date:', error);
            return 'Data inválida';
        }
    };

    const requestSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const getSortedData = () => {
        if (!sortConfig.key) return logs;

        return [...logs].sort((a, b) => {
            if (sortConfig.key === 'data_log') {
                return sortConfig.direction === 'asc' 
                    ? new Date(a.data_log) - new Date(b.data_log)
                    : new Date(b.data_log) - new Date(a.data_log);
            }

            if (a[sortConfig.key] < b[sortConfig.key]) {
                return sortConfig.direction === 'asc' ? -1 : 1;
            }
            if (a[sortConfig.key] > b[sortConfig.key]) {
                return sortConfig.direction === 'asc' ? 1 : -1;
            }
            return 0;
        });
    };

    const getSortIcon = (key) => {
        if (sortConfig.key !== key) return '-';
        return sortConfig.direction === 'asc' ? '↑' : '↓';
    };

    if (isLoading) {
        return (
            <div className="container">
                <div className="card">
                    <h2 className="card-header">Carregando histórico de assinaturas...</h2>
                </div>
            </div>
        );
    }

    const sortedLogs = getSortedData();

    return (
        <div className="container">
            <h1 className="page-title">Histórico de Assinaturas</h1>
            {erro && <div className="error-message">{erro}</div>}

            <div className="card">
                <h2 className="card-header">Histórico de Alterações</h2>
                {logs.length === 0 ? (
                    <p className="card-subheader">Nenhum registro encontrado.</p>
                ) : (
                    <div className="table-container" style={{ 
                        maxHeight: 'calc(100vh - 215px)', 
                        overflowY: 'auto',
                        overflowX: 'auto',
                        position: 'relative'
                    }}>
                        <table className="table" style={{ 
                            width: '100%',
                            minWidth: '800px',
                            borderCollapse: 'collapse'
                        }}>
                            <thead style={{
                                position: 'sticky',
                                top: 0,
                                backgroundColor: 'white',
                                zIndex: 1
                            }}>
                                <tr>
                                    <th 
                                        style={{ 
                                            minWidth: '180px', 
                                            textAlign: 'center',
                                            cursor: 'pointer',
                                            userSelect: 'none'
                                        }}
                                        onClick={() => requestSort('data_log')}
                                    >
                                        Data {getSortIcon('data_log')}
                                    </th>
                                    <th 
                                        style={{ 
                                            minWidth: '200px', 
                                            textAlign: 'center',
                                            cursor: 'pointer',
                                            userSelect: 'none'
                                        }}
                                        onClick={() => requestSort('nome_assinatura')}
                                    >
                                        Assinatura {getSortIcon('nome_assinatura')}
                                    </th>
                                    <th 
                                        style={{ 
                                            minWidth: '120px', 
                                            textAlign: 'center',
                                            cursor: 'pointer',
                                            userSelect: 'none'
                                        }}
                                        onClick={() => requestSort('acao')}
                                    >
                                        Ação {getSortIcon('acao')}
                                    </th>
                                    <th style={{ minWidth: '250px', textAlign: 'center' }}>Detalhes</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedLogs.map((log, index) => (
                                    <tr key={`${log.id_log || index}-${log.data_log}`}>
                                        <td style={{ whiteSpace: 'nowrap', textAlign: 'center' }}>{formatDate(log.data_log)}</td>
                                        <td style={{ textAlign: 'center' }}>{log.nome_assinatura}</td>
                                        <td style={{ textAlign: 'center' }}>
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