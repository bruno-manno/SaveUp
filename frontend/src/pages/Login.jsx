import { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { loginUsuario } from '../api';

function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setErro('');
        
        // Validação client-side
        if (!email || !senha) {
            setErro('Por favor, preencha todos os campos');
            return;
        }
        
        if (!email.includes('@')) {
            setErro('Por favor, insira um email válido');
            return;
        }

        setIsLoading(true);
        try {
            const { token, usuario } = await loginUsuario(email, senha);
            if (!token) {
                throw new Error('Token não recebido do servidor');
            }
            localStorage.setItem('token', token);
            localStorage.setItem('usuario', JSON.stringify(usuario));
            navigate('/home');
        } catch (error) {
            setErro(error.message || 'Email ou senha inválidos');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
            <h1>Login</h1>
            {location.state?.message && (
                <p style={{ color: 'green' }}>{location.state.message}</p>
            )}
            {erro && <p style={{ color: 'red' }}>{erro}</p>}
            <form onSubmit={handleLogin}>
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
                <button type="submit" disabled={isLoading}>
                    {isLoading ? 'Entrando...' : 'Entrar'}
                </button>
            </form>
            <p>
                Não tem uma conta? <Link to="/registro">Cadastre-se</Link>
            </p>
        </div>
    );
}

export default Login;
