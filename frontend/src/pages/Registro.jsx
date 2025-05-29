import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { criarUsuario } from '../api';

function Registro() {
    const navigate = useNavigate();
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [confirmarSenha, setConfirmarSenha] = useState('');
    const [erro, setErro] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const validarFormulario = () => {
        if (!nome || !email || !senha || !confirmarSenha) {
            setErro('Por favor, preencha todos os campos');
            return false;
        }

        if (!email.includes('@')) {
            setErro('Por favor, insira um email válido');
            return false;
        }

        if (senha.length < 8) {
            setErro('A senha deve ter pelo menos 8 caracteres');
            return false;
        }

        if (senha !== confirmarSenha) {
            setErro('As senhas não coincidem');
            return false;
        }

        return true;
    };

    const registrar = async (e) => {
        e.preventDefault();
        setErro('');

        if (!validarFormulario()) {
            return;
        }

        setIsLoading(true);
        try {
            await criarUsuario({ nome, email, senha });
            navigate('/', { 
                state: { 
                    message: 'Cadastro realizado com sucesso! Por favor, faça login.' 
                } 
            });
        } catch (error) {
            setErro('Erro ao cadastrar usuário. Tente novamente.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
            <h1>Registro</h1>
            {erro && <p style={{ color: 'red' }}>{erro}</p>}
            <form onSubmit={registrar}>
                <input 
                    placeholder="Nome" 
                    value={nome}
                    onChange={e => setNome(e.target.value)}
                    required
                    disabled={isLoading}
                />
                <input 
                    type="email"
                    placeholder="Email" 
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    disabled={isLoading}
                />
                <input 
                    type="password" 
                    placeholder="Senha" 
                    value={senha}
                    onChange={e => setSenha(e.target.value)}
                    required
                    disabled={isLoading}
                />
                <input 
                    type="password" 
                    placeholder="Confirmar Senha" 
                    value={confirmarSenha}
                    onChange={e => setConfirmarSenha(e.target.value)}
                    required
                    disabled={isLoading}
                />
                <button type="submit" disabled={isLoading}>
                    {isLoading ? 'Cadastrando...' : 'Cadastrar'}
                </button>
            </form>
            <p>
                Já tem uma conta? <Link to="/">Faça login</Link>
            </p>
        </div>
    );
}

export default Registro;
