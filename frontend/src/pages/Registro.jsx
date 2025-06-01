import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { criarUsuario } from '../api';
import logo from '../assets/logo.png';

function Registro() {
    const navigate = useNavigate();
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [confirmarSenha, setConfirmarSenha] = useState('');
    const [erro, setErro] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErro('');

        if (senha !== confirmarSenha) {
            setErro('As senhas não coincidem');
            return;
        }

        setIsLoading(true);

        try {
            await criarUsuario({ nome, email, senha });
            navigate('/login', { state: { message: 'Registro realizado com sucesso! Faça login para continuar.' } });
        } catch (error) {
            setErro('Erro ao registrar usuário. Tente novamente.');
        } finally {
            setIsLoading(false);
        }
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
                        <label className="form-label">Nome</label>
                        <input
                            type="text"
                            className="form-input"
                            value={nome}
                            onChange={(e) => setNome(e.target.value)}
                            required
                        />
                    </div>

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

                    <div className="form-group">
                        <label className="form-label">Confirmar Senha</label>
                        <input
                            type="password"
                            className="form-input"
                            value={confirmarSenha}
                            onChange={(e) => setConfirmarSenha(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={isLoading}
                        style={{ width: '100%', marginTop: '1rem' }}
                    >
                        {isLoading ? 'Registrando...' : 'Registrar'}
                    </button>
                </form>

                <div className="login-footer">
                    <p>
                        Já tem uma conta?{' '}
                        <Link to="/">Faça login</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Registro;
