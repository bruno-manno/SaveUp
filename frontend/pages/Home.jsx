import { useEffect, useState } from 'react';

function Home() {
    const [assinaturas, setAssinaturas] = useState([]);
    const [total, setTotal] = useState(0);
    const id_usuario = 1;  // Simulando usuário logado

    useEffect(() => {
        fetch(`http://localhost:3000/assinaturas?id_usuario=${id_usuario}`)
            .then(res => res.json())
            .then(setAssinaturas);

        fetch(`http://localhost:3000/relatorios?id_usuario=${id_usuario}`)
            .then(res => res.json())
            .then(data => setTotal(data.total));
    }, []);

    return (
        <div>
            <h1>Dashboard</h1>
            <h2>Total Assinaturas: R$ {total}</h2>
            <ul>
                {assinaturas.map(a => (
                    <li key={a.id_assinatura}>
                        {a.nome_assinatura} - R$ {a.valor} - Vence em {a.vencimento}
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default Home;
