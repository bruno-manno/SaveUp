import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { criarUsuario } from '../api';
import '../assets/styles.css';
import logo from '../assets/logo.png';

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
            setErro(error.message || 'Erro ao cadastrar usuário. Tente novamente.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="registro-container">
            <div className="registro-left">
                <img src={logo} alt="SaveUp Logo" className="registro-logo" />
                <h1 className="registro-title">SaveUp</h1>
                <p className="registro-tagline">
                    Controle suas assinaturas, economize e simplifique sua vida financeira.
                </p>
                <p className="registro-subtag">Experimente agora!</p>
            </div>
            
            <div className="registro-card">
                <h2 className="card-header">Crie sua conta</h2>
                {erro && <div className="erro-mensagem">{erro}</div>}
                
                <form onSubmit={registrar} className="card-form">
                    <div className="form-group">
                        <input 
                            type="text"
                            placeholder="Nome completo" 
                            value={nome}
                            onChange={e => setNome(e.target.value)}
                            required
                            disabled={isLoading}
                            className="card-input"
                        />
                    </div>

                    <div className="form-group">
                        <input 
                            type="email"
                            placeholder="Email" 
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                            disabled={isLoading}
                            className="card-input"
                        />
                    </div>

                    <div className="form-group">
                        <input 
                            type="password" 
                            placeholder="Senha" 
                            value={senha}
                            onChange={e => setSenha(e.target.value)}
                            required
                            disabled={isLoading}
                            className="card-input"
                        />
                    </div>

                    <div className="form-group">
                        <input 
                            type="password" 
                            placeholder="Confirmar senha" 
                            value={confirmarSenha}
                            onChange={e => setConfirmarSenha(e.target.value)}
                            required
                            disabled={isLoading}
                            className="card-input"
                        />
                    </div>

                    <button 
                        type="submit" 
                        className="card-button"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Cadastrando...' : 'Cadastrar'}
                    </button>
                </form>

                <button className="google-button">
                    <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" />
                    Continue com Google
                </button>

                <div className="social-icons">
                    <i className="icon-facebook" />
                    <i className="icon-instagram" />
                    <i className="icon-twitter" />
                </div>

                <p className="login-link">
                    Já tem uma conta? <Link to="/">Faça login</Link>
                </p>
            </div>
        </div>
    );
}

export default Registro;
