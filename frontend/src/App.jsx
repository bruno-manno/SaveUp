import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import Home from './pages/Home';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Relatorios from "./pages/Relatorios";
import Notificacoes from "./pages/Notificacoes";
import LogsAssinatura from "./pages/LogsAssinatura";
import Configuracoes from "./pages/Configuracoes";
import ProtectedRoute from './components/ProtectedRoute';
import './styles/global.css';

// Your Google OAuth Client ID
const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID;

function App() {
    return (
        <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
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
        </GoogleOAuthProvider>
    );
}

export default App;
