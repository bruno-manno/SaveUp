import { useEffect, useState } from "react";

function Configuracoes() {
  const [config, setConfig] = useState([]);

  useEffect(() => {
    fetch("http://localhost:3001/configuracoes")
      .then((res) => res.json())
      .then(setConfig);
  }, []);

  const atualizar = (chave, valor) => {
    fetch("http://localhost:3001/configuracoes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chave, valor }),
    }).then(() => alert("Atualizado!"));
  };

  return (
    <div>
      <h1>Configurações Globais</h1>
      {config.map((c) => (
        <div key={c.chave}>
          <label>{c.chave}</label>
          <input
            defaultValue={c.valor}
            onBlur={(e) => atualizar(c.chave, e.target.value)}
          />
        </div>
      ))}
    </div>
  );
}

export default Configuracoes;
