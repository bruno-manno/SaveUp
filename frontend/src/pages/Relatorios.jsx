import { useEffect, useState } from "react";
import { 
    getRelatorioCompleto, 
    getSugestoesIA 
} from "../api";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    BarElement
} from 'chart.js';
import { Pie, Line, Bar } from 'react-chartjs-2';

// Registrar componentes do Chart.js
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
);

/**
 * Componente de Relatórios Financeiros
 * Exibe gráficos e análises dos gastos com assinaturas
 */
function Relatorios() {
    const [dados, setDados] = useState({
        total: 0,
        porTipo: [],
        tendenciaMensal: [],
        comparativoAnual: []
    });
    const [sugestoes, setSugestoes] = useState([]);
    const [erro, setErro] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const carregarDados = async () => {
        setErro('');
        setIsLoading(true);
        try {
            const [relatorioData, sugestoesData] = await Promise.all([
                getRelatorioCompleto(),
                getSugestoesIA()
            ]);
            setDados(relatorioData);
            setSugestoes(sugestoesData);
        } catch (error) {
            setErro('Erro ao carregar dados. Tente novamente.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        carregarDados();
    }, []);

    if (isLoading) {
        return (
            <div className="container">
                <div className="card">
                    <h2 className="card-header">Carregando relatórios...</h2>
                </div>
            </div>
        );
    }

    return (
        <div className="container">
            <h1 className="page-title">Relatórios</h1>
            {erro && <div className="error-message">{erro}</div>}

            <div className="card">
                <h2 className="card-header">Total de Gastos</h2>
                <h3 className="card-subheader">R$ {dados.total.toFixed(2)}</h3>
            </div>

            <div className="card">
                <h2 className="card-header">Gastos por Categoria</h2>
                <div style={{ height: '300px' }}>
                    <Pie
                        data={{
                            labels: dados.porTipo.map(item => item.categoria),
                            datasets: [{
                                data: dados.porTipo.map(item => item.valor),
                                backgroundColor: [
                                    '#FF6384',
                                    '#36A2EB',
                                    '#FFCE56',
                                    '#4BC0C0',
                                    '#9966FF'
                                ]
                            }]
                        }}
                        options={{
                            responsive: true,
                            maintainAspectRatio: false
                        }}
                    />
                </div>
            </div>

            <div className="card">
                <h2 className="card-header">Tendência Mensal</h2>
                <div style={{ height: '300px' }}>
                    <Line
                        data={{
                            labels: dados.tendenciaMensal.map(item => item.mes),
                            datasets: [{
                                label: 'Gastos Mensais',
                                data: dados.tendenciaMensal.map(item => item.valor),
                                borderColor: '#36A2EB',
                                tension: 0.1
                            }]
                        }}
                        options={{
                            responsive: true,
                            maintainAspectRatio: false
                        }}
                    />
                </div>
            </div>

            <div className="card">
                <h2 className="card-header">Comparativo Anual</h2>
                <div style={{ height: '300px' }}>
                    <Bar
                        data={{
                            labels: dados.comparativoAnual.map(item => item.ano),
                            datasets: [{
                                label: 'Gastos Anuais',
                                data: dados.comparativoAnual.map(item => item.valor),
                                backgroundColor: '#4BC0C0'
                            }]
                        }}
                        options={{
                            responsive: true,
                            maintainAspectRatio: false
                        }}
                    />
                </div>
            </div>

            {sugestoes.length > 0 && (
                <div className="card">
                    <h2 className="card-header">Sugestões de Economia</h2>
                    <ul className="sugestoes-list">
                        {sugestoes.map((sugestao, index) => (
                            <li key={index} className="sugestao-item">
                                {sugestao}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

export default Relatorios;
