import { useEffect, useState } from "react";
import { getLogsAssinatura } from "../api";

/**
 * Componente de Logs de Assinatura
 * Permite consultar o histórico de alterações de uma assinatura específica
 */
function LogsAssinatura() {
  // Estados para gerenciar ID da assinatura, logs, erros e carregamento
  const [idAssinatura, setIdAssinatura] = useState("");
  const [logs, setLogs] = useState([]);
  const [erro, setErro] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Busca os logs de uma assinatura específica
   * Atualiza o estado com os logs ou exibe erro em caso de falha
   */
  const buscarLogs = async () => {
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
  };

  return (
    <div>
      <h1>Logs de Alterações</h1>
      
      {/* Formulário de busca */}
      <div style={{ marginBottom: '1rem' }}>
        <input
          placeholder="ID da Assinatura"
          value={idAssinatura}
          onChange={(e) => setIdAssinatura(e.target.value)}
          style={{ marginRight: '0.5rem' }}
        />
        <button 
          onClick={buscarLogs}
          disabled={isLoading}
        >
          {isLoading ? 'Buscando...' : 'Buscar'}
        </button>
      </div>

      {/* Mensagem de erro */}
      {erro && <p style={{ color: 'red' }}>{erro}</p>}
      
      {/* Lista de logs ou mensagem de vazio */}
      {logs.length === 0 && !isLoading && !erro ? (
        <p>Nenhum log encontrado para esta assinatura.</p>
      ) : (
        <ul>
          {logs.map((log) => (
            <li key={log.id_log}>
              <strong>[{log.acao}]</strong> {new Date(log.data_log).toLocaleString()}
              <br />
              {log.detalhes}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default LogsAssinatura;
