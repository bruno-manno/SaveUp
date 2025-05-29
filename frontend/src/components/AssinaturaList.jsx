import React, { useEffect, useState } from 'react';
import { getAssinaturas, deletarAssinatura } from '../api';

export default function AssinaturaList() {
  const [assinaturas, setAssinaturas] = useState([]);

  const carregar = async () => {
    const dados = await getAssinaturas();
    setAssinaturas(dados);
  };

  const remover = async (id) => {
    await deletarAssinatura(id);
    carregar();
  };

  useEffect(() => {
    carregar();
  }, []);

  return (
    <div>
      <h2>Assinaturas</h2>
      <ul>
        {assinaturas.map((a) => (
          <li key={a.id_assinatura}>
            {a.nome_assinatura} - R$ {a.valor}
            <button onClick={() => remover(a.id_assinatura)}>Remover</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
