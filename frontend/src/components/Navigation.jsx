import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Navigation.css';

function Navigation() {
    const navigate = useNavigate();

    const handleLogout = () => {
        // Remove both tokens and user info
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('usuario');
        navigate('/'); // Redirect to login page
    };

    return (
        <nav className="main-nav">
            <div className="nav-brand">
                <h1>SaveUp</h1>
            </div>
            <ul className="nav-links">
                <li><Link to="/home" className="nav-link">Dashboard</Link></li>
                <li><Link to="/relatorios" className="nav-link">Reports</Link></li>
                <li><Link to="/notificacoes" className="nav-link">Notifications</Link></li>
                <li><Link to="/logs" className="nav-link">Logs</Link></li> 
                <li><Link to="/configuracoes" className="nav-link">Settings</Link></li>
                <li><button onClick={handleLogout} className="logout-btn">Logout</button></li>
            </ul>
        </nav>
    );
}

export default Navigation; 