import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { loginUsuario, loginWithGoogle } from '../api';
import logo from '../assets/logo.png';

function Login() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErro('');
        setIsLoading(true);

        try {
            const response = await loginUsuario(email, senha);
            localStorage.setItem('accessToken', response.accessToken);
            localStorage.setItem('refreshToken', response.refreshToken);
            localStorage.setItem('usuario', JSON.stringify(response.usuario));
            navigate('/home');
        } catch (error) {
            setErro('Email ou senha inválidos');
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            const response = await loginWithGoogle(credentialResponse.credential);
            localStorage.setItem('accessToken', response.accessToken);
            localStorage.setItem('refreshToken', response.refreshToken);
            localStorage.setItem('usuario', JSON.stringify(response.usuario));
            navigate('/home');
        } catch (error) {
            console.error('Erro ao fazer login com Google', error);
            setErro('Erro ao fazer login com Google');
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleError = (error) => {
        console.error('Erro no login com Google (biblioteca):', error);
        setErro('Erro ao fazer login com Google');
    };

    const handleTestLogin = () => {
        const testUser = {
            id: 1,
            nome: 'Usuário Teste',
            email: 'teste@teste.com'
        };
        
        // Criar tokens de teste (não válidos para API, mas suficientes para testar a UI)
        const testAccessToken = 'test_access_token';
        const testRefreshToken = 'test_refresh_token';
        
        localStorage.setItem('accessToken', testAccessToken);
        localStorage.setItem('refreshToken', testRefreshToken);
        localStorage.setItem('usuario', JSON.stringify(testUser));
        
        navigate('/home');
    };

    return (
        <div className="login-container">
            <div className="card login-card">
                <div className="login-header">
                    <img src={logo} alt="SaveUp Logo" className="login-logo" />
                    <h1 className="login-title">SaveUp</h1>
                    <p className="login-subtitle">Gerencie suas assinaturas de forma inteligente</p>
                </div>

                {erro && <div className="error-message">{erro}</div>}

                <form onSubmit={handleSubmit} className="login-form">
                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input
                            type="email"
                            className="form-input"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Senha</label>
                        <input
                            type="password"
                            className="form-input"
                            value={senha}
                            onChange={(e) => setSenha(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={isLoading}
                        style={{ width: '100%', marginTop: '1rem' }}
                    >
                        {isLoading ? 'Entrando...' : 'Entrar'}
                    </button>
                </form>

                <div className="divider">
                    <span>ou</span>
                </div>

                <div className="google-login-container">
                    <GoogleLogin
                        onSuccess={handleGoogleSuccess}
                        onError={handleGoogleError}
                        useOneTap
                    />
                </div>

                {process.env.REACT_APP_ENABLE_TEST_USER === 'true' && (
                    <button 
                        className="btn btn-secondary"
                        onClick={handleTestLogin}
                        style={{ width: '100%', marginTop: '1rem' }}
                    >
                        Entrar como Usuário Teste
                    </button>
                )}

                <div className="login-footer">
                    <p>
                        Não tem uma conta?{' '}
                        <Link to="/registro">Registre-se</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Login;
