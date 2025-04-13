import { useEffect, useState } from "react";

function LogsAssinatura() {
  const [idAssinatura, setIdAssinatura] = useState("");
  const [logs, setLogs] = useState([]);

  const buscarLogs = () => {
    fetch(`http://localhost:3000/logs-assinatura/${idAssinatura}`)
      .then((res) => res.json())
      .then(setLogs);
  };

  return (
    <div>
      <h1>Logs de Alterações</h1>
      <input
        placeholder="ID da Assinatura"
        value={idAssinatura}
        onChange={(e) => setIdAssinatura(e.target.value)}
      />
      <button onClick={buscarLogs}>Buscar</button>

      <ul>
        {logs.map((log) => (
          <li key={log.id_log}>
            [{log.acao}] {log.data_log} <br />
            {log.detalhes}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default LogsAssinatura;
