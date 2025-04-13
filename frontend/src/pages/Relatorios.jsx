import { useEffect, useState } from "react";

function Relatorios() {
  const user = JSON.parse(localStorage.getItem("user"));
  const [total, setTotal] = useState(0);
  const [sugestoes, setSugestoes] = useState([]);

  console.log("Página de Relatórios carregada");
  return <h1>Relatórios</h1>;

  useEffect(() => {
    fetch(`http://localhost:3000/relatorios?id_usuario=${user.id_usuario}`)
      .then((res) => res.json())
      .then((data) => setTotal(data.total));

    fetch(`http://localhost:3000/sugestoes-ia/${user.id_usuario}`)
      .then((res) => res.json())
      .then(setSugestoes);
  }, [user.id_usuario]);

  return (
    <div>
      <h1>Relatórios Financeiros</h1>
      <p>Total gasto: R$ {total?.toFixed(2)}</p>

      <h2>Sugestões de IA</h2>
      <ul>
        {sugestoes.map((s) => (
          <li key={s.id_sugestao}>{s.descricao}</li>
        ))}
      </ul>
    </div>
  );
}

export default Relatorios;
