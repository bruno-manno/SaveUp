import { useEffect, useState } from 'react';
import AssinaturaForm from '../components/AssinaturaForm';
import AssinaturaList from '../components/AssinaturaList';
import { getRelatorioCompleto } from '../api';

/**
 * Componente principal da página inicial
 * Exibe o dashboard com total de gastos e lista de assinaturas
 */
function Home() {
    // Estados para gerenciar o total de gastos, erros e carregamento
    const [total, setTotal] = useState(0);
    const [erro, setErro] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    /**
     * Carrega o valor total gasto em assinaturas
     * Atualiza o estado com o valor ou exibe erro em caso de falha
     */
    const carregarTotal = async () => {
        setErro('');
        setIsLoading(true);
        try {
            const data = await getRelatorioCompleto();
            setTotal(data.total || 0);
        } catch (error) {
            setErro('Erro ao carregar o total de gastos. Tente novamente.');
        } finally {
            setIsLoading(false);
        }
    };

    // Carrega o total ao montar o componente
    useEffect(() => {
        carregarTotal();
    }, []);

    return (
        <div className="container">
            <h1 className="page-title">Dashboard</h1>
            {erro && <div className="error-message">{erro}</div>}
            <div className="card">
                <h2 className="card-header">
                    Total Assinaturas: R$ {isLoading ? 'Carregando...' : total.toFixed(2)}
                </h2>
            </div>

            {/* Formulário para adicionar novas assinaturas */}
            <div className="card">
                <h2 className="card-header">Nova Assinatura</h2>
                <AssinaturaForm onSuccess={carregarTotal} />
            </div>
            
            {/* Lista de assinaturas existentes */}
            <div className="card">
                <h2 className="card-header">Suas Assinaturas</h2>
                <AssinaturaList />
            </div>
        </div>
    );
}

export default Home;
