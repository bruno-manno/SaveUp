import { useEffect, useState } from "react";

function Notificacoes() {
  const user = JSON.parse(localStorage.getItem("user"));
  const [notificacoes, setNotificacoes] = useState([]);

  useEffect(() => {
    fetch(`http://localhost:3000/notificacoes?id_usuario=${user.id_usuario}`)
      .then((res) => res.json())
      .then(setNotificacoes);
  }, [user.id_usuario]);

  return (
    <div>
      <h1>Notificações</h1>
      <ul>
        {notificacoes.map((n) => (
          <li key={n.id_notificacao}>
            {n.tipo_notificacao} via {n.metodo_envio} ({n.frequencia})
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Notificacoes;
