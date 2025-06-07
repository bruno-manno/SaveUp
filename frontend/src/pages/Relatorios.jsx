import { useEffect, useState, useMemo } from "react";
import { 
    getRelatorioCompleto
    // Removida importação de getSugestoesIA pois não é mais utilizada
    // getSugestoesIA 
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
    // Removido o estado de sugestões pois não são mais exibidas aqui
    // const [sugestoes, setSugestoes] = useState([]);
    const [erro, setErro] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Função auxiliar para obter todos os meses do ano atual
    const getMonthsOfCurrentYear = () => {
        const currentYear = new Date().getFullYear();
        const months = [];
        for (let month = 0; month < 12; month++) {
            const date = new Date(currentYear, month);
            months.push({
                mes: `${currentYear}-${String(month + 1).padStart(2, '0')}`,
                total: 0
            });
        }
        return months;
    };

    const carregarDados = async () => {
        setErro('');
        setIsLoading(true);
        try {
            // Carrega primeiro os dados do relatório
            const relatorioData = await getRelatorioCompleto();
            
            // Obtém todos os meses do ano atual com valores zero
            const allMonths = getMonthsOfCurrentYear();
            
            // Mescla os dados reais com todos os meses
            const processedTendenciaMensal = allMonths.map(month => {
                const existingData = relatorioData.tendenciaMensal.find(item => item.mes === month.mes);
                return {
                    ...month,
                    total: existingData ? parseFloat(existingData.total) || 0 : 0
                };
            });
            
            // Converte números em string para números reais para o gráfico
            const processedRelatorioData = {
                total: parseFloat(relatorioData.total) || 0,
                porTipo: relatorioData.porTipo.map(item => ({
                    ...item,
                    total: parseFloat(item.total) || 0,
                })),
                tendenciaMensal: processedTendenciaMensal,
                comparativoAnual: relatorioData.comparativoAnual.map(item => ({
                    ...item,
                    total: parseFloat(item.total) || 0,
                })),
            };

            setDados(processedRelatorioData);

            // Removed the suggestion loading logic from here
            // try {
            //     const sugestoesData = await getSugestoesIA();
            //     setSugestoes(sugestoesData);
            // } catch (sugestoesError) {
            //     console.error('Erro ao carregar sugestões:', sugestoesError);
            //     setSugestoes([]); // Set empty array if suggestions fail to load
            // }
        
        } catch (error) {
            console.error('Erro detalhado ao carregar dados:', error);
            setErro('Erro ao carregar dados. Tente novamente.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        carregarDados();
    }, []);

    // Calcula o total do mês atual a partir da tendência mensal
    const currentMonthTotal = useMemo(() => {
        const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM format
        const monthData = dados.tendenciaMensal.find(item => item.mes === currentMonth);
        return monthData?.total || 0;
    }, [dados.tendenciaMensal]);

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
                <h2 className="card-header">Total de Gastos {new Date().getFullYear()}</h2>
                <h3 className="card-subheader">R$ {parseFloat(dados.total).toFixed(2)}</h3>
            </div>

            <div className="card">
                <h2 className="card-header">Gastos por Categoria</h2>
                <div style={{ height: '300px' }}>
                    <Pie
                        data={{
                            labels: dados.porTipo.map(item => item.tipo),
                            datasets: [{
                                data: dados.porTipo.map(item => item.total),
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
                            maintainAspectRatio: false,
                            plugins: {
                                tooltip: {
                                    callbacks: {
                                        label: function(context) {
                                            let label = context.dataset.label || '';
                                            if (label) {
                                                label += ': ';
                                            }
                                            if (context.raw !== null) {
                                                label += 'R$ ' + parseFloat(context.raw).toFixed(2);
                                            }
                                            return label;
                                        }
                                    }
                                }
                            }
                        }}
                    />
                </div>
            </div>

            <div className="card">
                <h2 className="card-header">Tendência Mensal</h2>
                <div style={{ height: '300px' }}>
                    <Line
                        data={{
                            labels: dados.tendenciaMensal.map(item => {
                                const [year, month] = item.mes.split('-');
                                const date = new Date(year, month - 1);
                                return date.toLocaleString('pt-BR', { month: 'short' });
                            }),
                            datasets: [{
                                label: 'Gastos Mensais',
                                data: dados.tendenciaMensal.map(item => item.total),
                                borderColor: 'rgba(54, 162, 235, 0.7)',
                                tension: 0.1
                            }]
                        }}
                        options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                                tooltip: {
                                    callbacks: {
                                        label: function(context) {
                                            let label = context.dataset.label || '';
                                            if (label) {
                                                label += ': ';
                                            }
                                            if (context.raw !== null) {
                                                label += 'R$ ' + parseFloat(context.raw).toFixed(2);
                                            }
                                            return label;
                                        }
                                    }
                                }
                            }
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
                            datasets: [
                                {
                                    label: 'Gastos Pagos',
                                    data: dados.comparativoAnual.map(item => parseFloat(item.total_pago) || 0),
                                    backgroundColor: '#4BC0C0',
                                    stack: 'comparativo'
                                },
                                {
                                    label: 'Gastos Esperados (Renovações)',
                                    data: dados.comparativoAnual.map(item => parseFloat(item.total_esperado_renovacoes) || 0),
                                    backgroundColor: 'rgba(75, 192, 192, 0.5)',
                                    stack: 'comparativo'
                                }
                            ]
                        }}
                        options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                                tooltip: {
                                    callbacks: {
                                        label: function(context) {
                                            let label = context.dataset.label || '';
                                            if (label) {
                                                label += ': ';
                                            }
                                            if (context.raw !== null) {
                                                label += 'R$ ' + parseFloat(context.raw).toFixed(2);
                                            }
                                            return label;
                                        }
                                    }
                                },
                                legend: {
                                    position: 'top',
                                }
                            },
                            scales: {
                                x: {
                                    stacked: true,
                                    title: {
                                        display: true,
                                        text: 'Ano'
                                    }
                                },
                                y: {
                                    stacked: true,
                                    beginAtZero: true,
                                    title: {
                                        display: true,
                                        text: 'Valor Total (R$)'
                                    }
                                }
                            }
                        }}
                    />
                </div>
            </div>
        </div>
    );
}

export default Relatorios;
