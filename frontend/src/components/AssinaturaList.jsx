import React, { useEffect, useState } from 'react';
import { listarAssinaturas, deletarAssinatura } from '../api';

export default function AssinaturaList() {
  const [assinaturas, setAssinaturas] = useState([]);
  const [erro, setErro] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const carregar = async () => {
    setErro('');
    setIsLoading(true);
    try {
      const dados = await listarAssinaturas();
      setAssinaturas(dados);
    } catch (error) {
      setErro('Erro ao carregar assinaturas. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const remover = async (id) => {
    setErro('');
    setIsDeleting(true);
    try {
      await deletarAssinatura(id);
      await carregar();
    } catch (error) {
      setErro('Erro ao remover assinatura. Tente novamente.');
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    carregar();
  }, []);

  if (isLoading) {
    return <div>Carregando assinaturas...</div>;
  }

  return (
    <div>
      <h2>Assinaturas</h2>
      {erro && <p style={{ color: 'red' }}>{erro}</p>}
      {assinaturas.length === 0 ? (
        <p>Nenhuma assinatura encontrada.</p>
      ) : (
        <ul>
          {assinaturas.map((a) => (
            <li key={a.id_assinatura}>
              <strong>{a.nome_assinatura}</strong>
              <br />
              Valor: R$ {parseFloat(a.valor).toFixed(2)}
              <br />
              Vencimento: {new Date(a.vencimento).toLocaleDateString()}
              <br />
              Método: {a.metodo_pagamento}
              <br />
              Frequência: {a.frequencia}
              {a.frequencia === 'PERSONALIZADO' && a.data_inicial && a.data_final && (
                <>
                  <br />
                  Período: {Math.ceil(Math.abs(new Date(a.data_final) - new Date(a.data_inicial)) / (1000 * 60 * 60 * 24))} dias
                </>
              )}
              <br />
              Tipo: {a.tipo}
              {a.dependentes > 0 && (
                <>
                  <br />
                  Dependentes: {a.dependentes}
                </>
              )}
              <button 
                onClick={() => remover(a.id_assinatura)}
                disabled={isDeleting}
              >
                {isDeleting ? 'Removendo...' : 'Remover'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
