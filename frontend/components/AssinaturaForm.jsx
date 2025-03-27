import { useState } from 'react';

function AssinaturaForm() {
    const [nome, setNome] = useState('');
    const [valor, setValor] = useState('');
    const [vencimento, setVencimento] = useState('');
    const [metodo, setMetodo] = useState('CARTAO');

    const salvar = () => {
        fetch('http://localhost:3310/assinaturas', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id_usuario: 1, nome, valor, vencimento, metodo_pagamento: metodo
            })
        }).then(() => alert('Assinatura criada!'));
    };

    return (
        <div>
            <h3>Nova Assinatura</h3>
            <input placeholder="Nome" onChange={e => setNome(e.target.value)} />
            <input placeholder="Valor" type="number" onChange={e => setValor(e.target.value)} />
            <input type="date" onChange={e => setVencimento(e.target.value)} />
            <select onChange={e => setMetodo(e.target.value)}>
                <option value="CARTAO">Cartão</option>
                <option value="PIX">PIX</option>
                <option value="BOLETO">Boleto</option>
            </select>
            <button onClick={salvar}>Salvar</button>
        </div>
    );
}

export default AssinaturaForm;
