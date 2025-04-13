import { useState } from 'react';

function Registro() {
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');

    const registrar = () => {
        fetch('http://localhost:3310/usuarios', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nome, email, senha })
        }).then(() => alert('Usuário cadastrado!'));
    };

    return (
        <div>
            <h1>Registro</h1>
            <input placeholder="Nome" onChange={e => setNome(e.target.value)} />
            <input placeholder="Email" onChange={e => setEmail(e.target.value)} />
            <input type="password" placeholder="Senha" onChange={e => setSenha(e.target.value)} />
            <button onClick={registrar}>Registrar</button>
        </div>
    );
}

export default Registro;
