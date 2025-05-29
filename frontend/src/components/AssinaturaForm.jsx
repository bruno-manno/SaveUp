import { useState } from 'react';
import { criarAssinatura } from '../api';

function AssinaturaForm({ onSuccess }) {
    const [form, setForm] = useState({
        nome_assinatura: '',
        valor: '',
        vencimento: '',
        metodo_pagamento: 'CARTAO',
        frequencia: 'MENSAL',
        tipo: 'PESSOAL',
        dependentes: 0,
        data_inicial: '',
        data_final: ''
    });
    const [erro, setErro] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = e => {
        const { name, value } = e.target;
        setForm(f => ({ ...f, [name]: value }));
    };

    const salvar = async (e) => {
        e.preventDefault();
        setErro('');

        if (!form.nome_assinatura || !form.valor || !form.vencimento) {
            setErro('Preencha todos os campos obrigatórios');
            return;
        }

        if (form.valor <= 0) {
            setErro('O valor deve ser maior que zero');
            return;
        }

        // Validação específica para frequência personalizada
        if (form.frequencia === 'PERSONALIZADO') {
            if (!form.data_inicial || !form.data_final) {
                setErro('Para frequência personalizada, preencha as datas inicial e final');
                return;
            }
            
            const dataInicial = new Date(form.data_inicial);
            const dataFinal = new Date(form.data_final);
            
            if (dataFinal <= dataInicial) {
                setErro('A data final deve ser posterior à data inicial');
                return;
            }

            // Calcula a diferença em dias
            const diffTime = Math.abs(dataFinal - dataInicial);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays < 7) {
                setErro('O período entre as datas inicial e final deve ser de pelo menos 7 dias');
                return;
            }
        }

        setIsLoading(true);
        try {
            const usuario = JSON.parse(localStorage.getItem('usuario'));
            await criarAssinatura({
                id_usuario: usuario.id_usuario,
                ...form
            });

            setForm({
                nome_assinatura: '',
                valor: '',
                vencimento: '',
                metodo_pagamento: 'CARTAO',
                frequencia: 'MENSAL',
                tipo: 'PESSOAL',
                dependentes: 0,
                data_inicial: '',
                data_final: ''
            });

            if (onSuccess) onSuccess();
        } catch (error) {
            setErro('Erro ao criar assinatura. Tente novamente.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
            <h3>Nova Assinatura</h3>
            {erro && <p style={{ color: 'red' }}>{erro}</p>}
            <form onSubmit={salvar}>
                <input 
                    name="nome_assinatura" 
                    placeholder="Nome" 
                    value={form.nome_assinatura} 
                    onChange={handleChange}
                    disabled={isLoading}
                    required
                />
                <input 
                    name="valor" 
                    placeholder="Valor" 
                    type="number" 
                    value={form.valor} 
                    onChange={handleChange}
                    disabled={isLoading}
                    required
                    min="0.01"
                    step="0.01"
                />
                <input 
                    name="vencimento" 
                    type="date" 
                    value={form.vencimento} 
                    onChange={handleChange}
                    disabled={isLoading}
                    required
                />
                <select 
                    name="metodo_pagamento" 
                    value={form.metodo_pagamento} 
                    onChange={handleChange}
                    disabled={isLoading}
                >
                    <option value="CARTAO">Cartão</option>
                    <option value="PIX">PIX</option>
                    <option value="BOLETO">Boleto</option>
                    <option value="TRANSFERENCIA">Transferência</option>
                </select>
                <select 
                    name="frequencia" 
                    value={form.frequencia} 
                    onChange={handleChange}
                    disabled={isLoading}
                >
                    <option value="MENSAL">Mensal</option>
                    <option value="ANUAL">Anual</option>
                    <option value="SEMANAL">Semanal</option>
                    <option value="PERSONALIZADO">Personalizado</option>
                </select>
                {form.frequencia === 'PERSONALIZADO' && (
                    <>
                        <input 
                            name="data_inicial" 
                            type="date" 
                            value={form.data_inicial} 
                            onChange={handleChange}
                            disabled={isLoading}
                            required
                            placeholder="Data Inicial"
                        />
                        <input 
                            name="data_final" 
                            type="date" 
                            value={form.data_final} 
                            onChange={handleChange}
                            disabled={isLoading}
                            required
                            placeholder="Data Final"
                        />
                    </>
                )}
                <select 
                    name="tipo" 
                    value={form.tipo} 
                    onChange={handleChange}
                    disabled={isLoading}
                >
                    <option value="PESSOAL">Pessoal</option>
                    <option value="FAMILIAR">Familiar</option>
                </select>
                <input
                    name="dependentes"
                    type="number"
                    placeholder="Dependentes"
                    value={form.dependentes}
                    onChange={handleChange}
                    disabled={isLoading}
                    min={0}
                />
                <button type="submit" disabled={isLoading}>
                    {isLoading ? 'Salvando...' : 'Salvar'}
                </button>
            </form>
        </div>
    );
}

export default AssinaturaForm;
