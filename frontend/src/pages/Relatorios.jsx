import { useEffect, useState } from "react";
import { getRelatorioTotal, getSugestoesIA } from "../api";

/**
 * Componente de Relatórios Financeiros
 * Exibe o total gasto e sugestões de economia baseadas em IA
 */
function Relatorios() {
  // Estados para gerenciar dados, erros e carregamento
  const [total, setTotal] = useState(0);
  const [sugestoes, setSugestoes] = useState([]);
  const [erro, setErro] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Carrega o total gasto e sugestões de economia
   * Atualiza os estados com os dados ou exibe erro em caso de falha
   */
  const carregarDados = async () => {
    setErro('');
    setIsLoading(true);
    try {
      const [totalGasto, sugestoesData] = await Promise.all([
        getRelatorioTotal(),
        getSugestoesIA()
      ]);
      setTotal(totalGasto);
      setSugestoes(sugestoesData);
    } catch (error) {
      setErro('Erro ao carregar dados. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  // Carrega os dados ao montar o componente
  useEffect(() => {
    carregarDados();
  }, []);

  if (isLoading) {
    return <div>Carregando relatórios...</div>;
  }

  return (
    <div>
      <h1>Relatórios Financeiros</h1>
      {erro && <p style={{ color: 'red' }}>{erro}</p>}
      
      {/* Seção de resumo com total gasto */}
      <div>
        <h2>Resumo</h2>
        <p>Total gasto: R$ {total.toFixed(2)}</p>
      </div>

      {/* Seção de sugestões de economia */}
      <div>
        <h2>Sugestões de IA</h2>
        {sugestoes.length === 0 ? (
          <p>Nenhuma sugestão disponível no momento.</p>
        ) : (
          <ul>
            {sugestoes.map((s) => (
              <li key={s.id_sugestao}>
                <strong>{s.titulo}</strong>
                <p>{s.descricao}</p>
                {s.valor_estimado && (
                  <p>Economia estimada: R$ {s.valor_estimado.toFixed(2)}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default Relatorios;
