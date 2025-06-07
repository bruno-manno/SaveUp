import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FaHome, FaChartBar, FaRocketchat, FaHistory, FaCog, FaSignOutAlt, FaTimes } from 'react-icons/fa';
import logo from '../assets/logo.png';

function Navigation() {
    const navigate = useNavigate();
    const location = useLocation(); // Obtém a localização atual
    const [showConfirmDialog, setShowConfirmDialog] = useState(false);

    const handleLogout = () => {
        // Remove ambos os tokens e informações do usuário
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('usuario');
        navigate('/'); // Redireciona para a página de login
    };

    const openConfirmDialog = () => {
        setShowConfirmDialog(true);
    };

    const closeConfirmDialog = () => {
        setShowConfirmDialog(false);
    };

    // Função auxiliar para determinar se um link está ativo
    const isLinkActive = (path) => {
        return location.pathname === path;
    };

    return (
        <>
            <nav className="sidebar">
                <div className="sidebar-brand">
                    <img src={logo} alt="SaveUp Logo" className="sidebar-logo" />
                    <h1>SaveUp</h1>
                </div>
                <ul className="sidebar-links">
                    <li>
                        <Link to="/home" className={`sidebar-link ${isLinkActive('/home') ? 'active-link' : ''}`}>
                            <FaHome className="sidebar-icon" />
                            <span>Dashboard</span>
                        </Link>
                    </li>
                    <li>
                        <Link to="/relatorios" className={`sidebar-link ${isLinkActive('/relatorios') ? 'active-link' : ''}`}>
                            <FaChartBar className="sidebar-icon" />
                            <span>Relatórios</span>
                        </Link>
                    </li>
                    <li>
                        <Link to="/notificacoes" className={`sidebar-link ${isLinkActive('/notificacoes') ? 'active-link' : ''}`}>
                            <FaRocketchat className="sidebar-icon" />
                            <span>Sugestões IA</span>
                        </Link>
                    </li>
                    <li>
                        <Link to="/logs" className={`sidebar-link ${isLinkActive('/logs') ? 'active-link' : ''}`}>
                            <FaHistory className="sidebar-icon" />
                            <span>Histórico</span>
                        </Link>
                    </li>
                    <li>
                        <Link to="/configuracoes" className={`sidebar-link ${isLinkActive('/configuracoes') ? 'active-link' : ''}`}>
                            <FaCog className="sidebar-icon" />
                            <span>Configurações</span>
                        </Link>
                    </li>
                </ul>
                <button className="sidebar-logout" onClick={openConfirmDialog}>
                    <FaSignOutAlt className="sidebar-icon" />
                    <span>Sair</span>
                </button>
            </nav>

            {/* Confirmation Dialog */}
            {showConfirmDialog && (
                <div className="modal-overlay">
                    <div className="modal-content modal-confirm">
                        <div className="modal-header">
                            <h2>Confirmar Saída</h2>
                            <button 
                                className="modal-close"
                                onClick={closeConfirmDialog}
                                title="Fechar"
                            >
                                <FaTimes />
                            </button>
                        </div>
                        <div className="modal-body">
                            <p>
                                Tem certeza que deseja sair da aplicação?
                            </p>
                        </div>
                        <div className="modal-actions">
                            <button 
                                className="btn btn-secondary"
                                onClick={closeConfirmDialog}
                            >
                                Cancelar
                            </button>
                            <button 
                                className="btn btn-danger"
                                onClick={handleLogout}
                            >
                                Sair
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default Navigation; 