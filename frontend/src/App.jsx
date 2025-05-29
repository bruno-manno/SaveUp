import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Relatorios from "./pages/Relatorios";
import Notificacoes from "./pages/Notificacoes";
import LogsAssinatura from "./pages/LogsAssinatura";
import Configuracoes from "./pages/Configuracoes";
import ProtectedRoute from './components/ProtectedRoute';

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Login />} />
                <Route path="/registro" element={<Registro />} />

                {/* Protected Routes */}
                <Route element={<ProtectedRoute />}>
                    <Route path="/home" element={<Home />} />
                    <Route path="/relatorios" element={<Relatorios />} />
                    <Route path="/notificacoes" element={<Notificacoes />} />
                    <Route path="/logs" element={<LogsAssinatura />} />
                    <Route path="/configuracoes" element={<Configuracoes />} />
                </Route>
            </Routes>
        </Router>
    );
}

export default App;
