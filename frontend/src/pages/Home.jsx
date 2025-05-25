import { useEffect, useState } from 'react';
import AssinaturaForm from '../components/AssinaturaForm';
import { listarAssinaturas, getRelatorioTotal } from '../api';

function Home() {
    const [assinaturas, setAssinaturas] = useState([]);
    const [total, setTotal] = useState(0);

    const carregarDados = async () => {
        const lista = await listarAssinaturas();
        setAssinaturas(lista);

        const totalGasto = await getRelatorioTotal();
        setTotal(totalGasto);
    };

    useEffect(() => {
        carregarDados();
    }, []);

    return (
        <div>
            <h1>Dashboard</h1>
            <h2>Total Assinaturas: R$ {total}</h2>

            <AssinaturaForm onSuccess={carregarDados} />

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
