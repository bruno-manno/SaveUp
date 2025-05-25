import { useState } from 'react';

function AssinaturaForm({ onSuccess }) {
    const [form, setForm] = useState({
        nome_assinatura: '',
        valor: '',
        vencimento: '',
        metodo_pagamento: 'CARTAO',
        frequencia: 'MENSAL',
        tipo: 'PESSOAL',
        dependentes: 0
    });

    const handleChange = e => {
        const { name, value } = e.target;
        setForm(f => ({ ...f, [name]: value }));
    };

    const salvar = async () => {
        if (!form.nome_assinatura || !form.valor || !form.vencimento) {
            return alert('Preencha todos os campos obrigatórios');
        }

        await fetch('http://localhost:3310/assinaturas', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id_usuario: 1,
                ...form
            })
        });

        alert('Assinatura criada!');
        setForm({ nome_assinatura: '', valor: '', vencimento: '', metodo_pagamento: 'CARTAO', frequencia: 'MENSAL', tipo: 'PESSOAL', dependentes: 0 });

        if (onSuccess) onSuccess();
    };

    return (
        <div>
            <h3>Nova Assinatura</h3>
            <input name="nome_assinatura" placeholder="Nome" value={form.nome_assinatura} onChange={handleChange} />
            <input name="valor" placeholder="Valor" type="number" value={form.valor} onChange={handleChange} />
            <input name="vencimento" type="date" value={form.vencimento} onChange={handleChange} />
            <select name="metodo_pagamento" value={form.metodo_pagamento} onChange={handleChange}>
                <option value="CARTAO">Cartão</option>
                <option value="PIX">PIX</option>
                <option value="BOLETO">Boleto</option>
                <option value="TRANSFERENCIA">Transferência</option>
            </select>
            <select name="frequencia" value={form.frequencia} onChange={handleChange}>
                <option value="MENSAL">Mensal</option>
                <option value="ANUAL">Anual</option>
                <option value="SEMANAL">Semanal</option>
            </select>
            <select name="tipo" value={form.tipo} onChange={handleChange}>
                <option value="PESSOAL">Pessoal</option>
                <option value="FAMILIAR">Familiar</option>
            </select>
            <input
                name="dependentes"
                type="number"
                placeholder="Dependentes"
                value={form.dependentes}
                onChange={handleChange}
                min={0}
            />
            <button onClick={salvar}>Salvar</button>
        </div>
    );
}

export default AssinaturaForm;
