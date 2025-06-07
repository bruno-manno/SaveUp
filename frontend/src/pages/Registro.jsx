import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { criarUsuario, loginWithGoogle } from '../api';
import logo from '../assets/logo.png';

function Registro() {
    const navigate = useNavigate();
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [confirmarSenha, setConfirmarSenha] = useState('');
    const [erro, setErro] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [passwordRequirements, setPasswordRequirements] = useState({
        length: false,
        uppercase: false,
        lowercase: false,
        number: false,
        special: false
    });
    const [emailTouched, setEmailTouched] = useState(false);
    const [passwordTouched, setPasswordTouched] = useState(false);

    // Valida os requisitos da senha
    useEffect(() => {
        setPasswordRequirements({
            length: senha.length >= 8,
            uppercase: /[A-Z]/.test(senha),
            lowercase: /[a-z]/.test(senha),
            number: /[0-9]/.test(senha),
            special: /[!@#$%^&*(),.?":{'{'}|&lt;&gt;]/.test(senha)
        });
    }, [senha]);

    const handleEmailChange = (e) => {
        setEmail(e.target.value);
    };

    const handleEmailBlur = () => {
        setEmailTouched(true);
    };

    const handlePasswordBlur = () => {
        setPasswordTouched(true);
    };

    const isEmailValid = (email) => {
        // Regex básica para validação de email
        const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i;
        return emailRegex.test(email);
    };

    const isPasswordValid = () => {
        return Object.values(passwordRequirements).every(req => req === true);
    };

    const isFormValid = () => {
        return isEmailValid(email) && isPasswordValid() && senha === confirmarSenha && nome;
    };

    const getMissingRequirements = () => {
        const missing = [];
        
        if (!nome) missing.push('Nome');
        if (!email) missing.push('Email');
        else if (!isEmailValid(email)) missing.push('Formato de Email inválido');

        if (!isPasswordValid()) {
            missing.push('Senha não atende aos requisitos');
        }
        if (senha !== confirmarSenha) missing.push('Senhas não coincidem');

        return missing.length > 0 ? `Faltando: ${missing.join(', ')}` : '';
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErro('');

        if (!isEmailValid(email)) {
            setErro('Formato de email inválido.');
            return;
        }

        if (!isPasswordValid()) {
            setErro('A senha não atende aos requisitos mínimos de segurança.');
            return;
        }

        if (senha !== confirmarSenha) {
            setErro('As senhas não coincidem');
            return;
        }

        setIsLoading(true);

        try {
            await criarUsuario({ nome, email, senha });
            navigate('/', { state: { message: 'Registro realizado com sucesso! Faça login para continuar.' } });
        } catch (error) {
            console.error('API Error:', error);
            if (error.message === 'Email já está em uso') {
                setErro(
                    <div>
                        Este email já está cadastrado em nossa plataforma.
                        <br />
                        Você já possui uma conta? 
                        <br />
                        <Link to="/" className="error-link">Faça login</Link> ou use um email diferente.
                    </div>
                );
            } else {
                setErro('Erro ao registrar usuário. Tente novamente.');
            }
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
            setErro('Erro ao fazer login com Google');
        }
    };

    const handleGoogleError = () => {
        setErro('Erro ao fazer login com Google');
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
                            onChange={handleEmailChange}
                            onBlur={handleEmailBlur}
                            required
                        />
                        {emailTouched && !isEmailValid(email) && (
                            <div className="error-message-inline">
                                Por favor, insira um email válido.
                            </div>
                        )}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Senha</label>
                        <input
                            type="password"
                            className="form-input"
                            value={senha}
                            onChange={(e) => setSenha(e.target.value)}
                            onBlur={handlePasswordBlur}
                            required
                        />
                        {passwordTouched && (
                            <div className="password-requirements">
                                <p className="requirements-title">A senha deve conter:</p>
                                <ul className="requirements-list">
                                    <li className={passwordRequirements.length ? 'met' : ''}>
                                        Pelo menos 8 caracteres
                                    </li>
                                    <li className={passwordRequirements.uppercase ? 'met' : ''}>
                                        Uma letra maiúscula
                                    </li>
                                    <li className={passwordRequirements.lowercase ? 'met' : ''}>
                                        Uma letra minúscula
                                    </li>
                                    <li className={passwordRequirements.number ? 'met' : ''}>
                                        Um número
                                    </li>
                                    <li className={passwordRequirements.special ? 'met' : ''}>
                                        Um caractere especial
                                    </li>
                                </ul>
                            </div>
                        )}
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
                        {confirmarSenha && senha !== confirmarSenha && (
                            <div className="error-message-inline">
                                As senhas não coincidem.
                            </div>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={isLoading || !isPasswordValid() || senha !== confirmarSenha}
                        style={{ width: '100%', marginTop: '1rem' }}
                    >
                        {isLoading ? 'Registrando...' : 'Registrar'}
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
