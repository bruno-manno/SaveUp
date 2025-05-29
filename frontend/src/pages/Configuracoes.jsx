import { useEffect, useState } from "react";
import { getConfiguracoes, updateConfiguracao } from "../api";

/**
 * Componente de Configurações
 * Permite visualizar e editar as configurações globais do sistema
 */
function Configuracoes() {
  // Estados para gerenciar configurações, erros e estados de carregamento
  const [config, setConfig] = useState([]);
  const [erro, setErro] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [atualizando, setAtualizando] = useState(false);

  /**
   * Carrega todas as configurações do sistema
   * Atualiza o estado com as configurações ou exibe erro em caso de falha
   */
  const carregarConfiguracoes = async () => {
    setErro('');
    setIsLoading(true);
    try {
      const data = await getConfiguracoes();
      setConfig(data);
    } catch (error) {
      setErro('Erro ao carregar configurações. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  // Carrega as configurações ao montar o componente
  useEffect(() => {
    carregarConfiguracoes();
  }, []);

  /**
   * Atualiza uma configuração específica
   * @param {string} chave - Chave da configuração
   * @param {string} valor - Novo valor
   */
  const atualizar = async (chave, valor) => {
    setErro('');
    setAtualizando(true);
    try {
      await updateConfiguracao(chave, valor);
      
      // Atualiza o valor localmente
      setConfig(config.map(c => 
        c.chave === chave ? { ...c, valor } : c
      ));
    } catch (error) {
      setErro('Erro ao atualizar configuração. Tente novamente.');
    } finally {
      setAtualizando(false);
    }
  };

  if (isLoading) {
    return <div>Carregando configurações...</div>;
  }

  return (
    <div>
      <h1>Configurações Globais</h1>
      {erro && <p style={{ color: 'red' }}>{erro}</p>}
      
      {/* Lista de configurações ou mensagem de vazio */}
      {config.length === 0 ? (
        <p>Nenhuma configuração encontrada.</p>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {config.map((c) => (
            <div key={c.chave} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <label style={{ minWidth: '200px' }}>{c.chave}</label>
              <input
                defaultValue={c.valor}
                onBlur={(e) => atualizar(c.chave, e.target.value)}
                disabled={atualizando}
                style={{ padding: '0.5rem' }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Configuracoes;
