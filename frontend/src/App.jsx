import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Relatorios from "./pages/Relatorios";
import Notificacoes from "./pages/Notificacoes";
import LogsAssinatura from "./pages/LogsAssinatura";
import Configuracoes from "./pages/Configuracoes";

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Login />} />
                <Route path="/registro" element={<Registro />} />
                <Route path="/home" element={<Home />} />
                <Route path="/relatorios" element={<Relatorios />} />
                <Route path="/notificacoes" element={<Notificacoes />} />
                <Route path="/logs" element={<LogsAssinatura />} />
                <Route path="/configuracoes" element={<Configuracoes />} />
            </Routes>
        </Router>
    );
}

export default App;
