import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Navigation() {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario'); // Also remove user info if stored
        navigate('/'); // Redirect to login page
    };

    return (
        <nav>
            <ul>
                <li><Link to="/home">Dashboard</Link></li>
                <li><Link to="/relatorios">Reports</Link></li>
                <li><Link to="/notificacoes">Notifications</Link></li>
                <li><Link to="/logs">Logs</Link></li> 
                <li><Link to="/configuracoes">Settings</Link></li>
                <li><button onClick={handleLogout}>Logout</button></li>
            </ul>
        </nav>
    );
}

export default Navigation; 