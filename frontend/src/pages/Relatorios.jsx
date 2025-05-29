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
        return <div>Carregando relatórios...</div>;
    }

    // Configuração do gráfico de pizza (por tipo)
    const dadosPizza = {
        labels: dados.porTipo.map(item => item.tipo),
        datasets: [{
            data: dados.porTipo.map(item => item.total),
            backgroundColor: [
                'rgba(255, 99, 132, 0.6)',
                'rgba(54, 162, 235, 0.6)',
                'rgba(255, 206, 86, 0.6)',
                'rgba(75, 192, 192, 0.6)'
            ]
        }]
    };

    // Configuração do gráfico de linha (tendência mensal)
    const dadosLinha = {
        labels: dados.tendenciaMensal.map(item => item.mes),
        datasets: [{
            label: 'Gastos Mensais',
            data: dados.tendenciaMensal.map(item => item.total),
            borderColor: 'rgb(75, 192, 192)',
            tension: 0.1
        }]
    };

    // Configuração do gráfico de barras (comparativo anual)
    const dadosBarras = {
        labels: dados.comparativoAnual.map(item => item.ano),
        datasets: [{
            label: 'Gastos Anuais',
            data: dados.comparativoAnual.map(item => item.total),
            backgroundColor: 'rgba(54, 162, 235, 0.6)'
        }]
    };

    // Add these options to the chart configurations
    const opcoesPizza = {
        plugins: {
            legend: {
                position: 'bottom'
            },
            tooltip: {
                callbacks: {
                    label: function(context) {
                        const label = context.label || '';
                        const value = context.raw || 0;
                        return `${label}: R$ ${value.toFixed(2)}`;
                    }
                }
            }
        }
    };

    const opcoesLinha = {
        plugins: {
            legend: {
                position: 'bottom'
            },
            tooltip: {
                callbacks: {
                    label: function(context) {
                        const value = context.raw || 0;
                        return `R$ ${value.toFixed(2)}`;
                    }
                }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: {
                    callback: function(value) {
                        return `R$ ${value}`;
                    }
                }
            }
        }
    };

    const opcoesBarras = {
        plugins: {
            legend: {
                position: 'bottom'
            },
            tooltip: {
                callbacks: {
                    label: function(context) {
                        const value = context.raw || 0;
                        return `R$ ${value.toFixed(2)}`;
                    }
                }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: {
                    callback: function(value) {
                        return `R$ ${value}`;
                    }
                }
            }
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            <h1>Relatórios Financeiros</h1>
            {erro && <p style={{ color: 'red' }}>{erro}</p>}
            
            {/* Resumo */}
            <div style={{ marginBottom: '30px' }}>
                <h2>Resumo</h2>
                <p>Total gasto: R$ {dados.total.toFixed(2)}</p>
            </div>

            {/* Gráficos */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
                <div>
                    <h3>Gastos por Tipo</h3>
                    <Pie data={dadosPizza} options={opcoesPizza} />
                </div>
                <div>
                    <h3>Tendência Mensal</h3>
                    <Line data={dadosLinha} options={opcoesLinha} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                    <h3>Comparativo Anual</h3>
                    <Bar data={dadosBarras} options={opcoesBarras} />
                </div>
            </div>

            {/* Sugestões */}
            <div>
                <h2>Sugestões de IA</h2>
                {sugestoes.length === 0 ? (
                    <p>Nenhuma sugestão disponível no momento.</p>
                ) : (
                    <ul>
                        {sugestoes.map((s) => (
                            <li key={s.id_sugestao}>
                                <strong>{s.titulo}</strong>
                                <p>{s.descricao}</p>
                                {s.valor_estimado && (
                                    <p>Economia estimada: R$ {s.valor_estimado.toFixed(2)}</p>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}

export default Relatorios;
