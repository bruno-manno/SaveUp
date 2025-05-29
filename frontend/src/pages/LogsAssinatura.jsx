import React, { useState, useEffect, useCallback } from 'react';
import { getLogsAssinatura } from '../api';

/**
 * Componente de Logs de Assinatura
 * Permite consultar o histórico de alterações de uma assinatura específica
 */
function LogsAssinatura() {
  // Estados para gerenciar ID da assinatura, logs, erros e carregamento
  const [idAssinatura] = useState("");
  const [logs, setLogs] = useState([]);
  const [erro, setErro] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Busca os logs de uma assinatura específica
   * Atualiza o estado com os logs ou exibe erro em caso de falha
   */
  const buscarLogs = useCallback(async () => {
    if (!idAssinatura.trim()) {
      setErro('Por favor, insira um ID de assinatura válido');
      return;
    }

    setErro('');
    setIsLoading(true);
    try {
      const data = await getLogsAssinatura(idAssinatura);
      setLogs(data);
    } catch (error) {
      setErro('Erro ao carregar logs. Tente novamente.');
      setLogs([]);
    } finally {
      setIsLoading(false);
    }
  }, [idAssinatura]);

  useEffect(() => {
    buscarLogs();
  }, [buscarLogs]);

  if (isLoading) {
    return (
      <div className="container">
        <div className="card">
          <h2 className="card-header">Carregando logs...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="page-title">Histórico de Assinaturas</h1>
      {erro && <div className="error-message">{erro}</div>}

      <div className="card">
        <h2 className="card-header">Logs de Assinatura</h2>
        {logs.length === 0 ? (
          <p className="card-subheader">Nenhum log de assinatura encontrado.</p>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Usuário</th>
                  <th>Documento</th>
                  <th>Status</th>
                  <th>Detalhes</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td>{new Date(log.data).toLocaleString('pt-BR')}</td>
                    <td>{log.usuario}</td>
                    <td>{log.documento}</td>
                    <td>
                      <span className={`status-badge ${log.status.toLowerCase()}`}>
                        {log.status}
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

export default LogsAssinatura;
