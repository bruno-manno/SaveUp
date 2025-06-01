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
                <Route path="/home" element={
                    <ProtectedRoute>
                        <Home />
                    </ProtectedRoute>
                } />
                <Route path="/relatorios" element={
                    <ProtectedRoute>
                        <Relatorios />
                    </ProtectedRoute>
                } />
                <Route path="/notificacoes" element={
                    <ProtectedRoute>
                        <Notificacoes />
                    </ProtectedRoute>
                } />
                <Route path="/logs" element={
                    <ProtectedRoute>
                        <LogsAssinatura />
                    </ProtectedRoute>
                } />
                <Route path="/configuracoes" element={
                    <ProtectedRoute>
                        <Configuracoes />
                    </ProtectedRoute>
                } />
            </Routes>
        </Router>
    );
}

export default App;
