import React, { useState, useEffect } from 'react';
import { getRelatorioTotal } from '../api';
import AssinaturaList from '../components/AssinaturaList';
import AssinaturaForm from '../components/AssinaturaForm';
import { FaPlus, FaTimes } from 'react-icons/fa';

/**
 * Componente principal da página inicial
 * Exibe o dashboard com total de gastos e lista de assinaturas
 */
export default function Home() {
    const [totalGasto, setTotalGasto] = useState(0);
    const [showNewForm, setShowNewForm] = useState(false);
    const [showExitConfirm, setShowExitConfirm] = useState(false);
    const [showSuccessMessage, setShowSuccessMessage] = useState(false);

    const carregarTotal = async () => {
        try {
            const total = await getRelatorioTotal();
            setTotalGasto(total);
        } catch (error) {
            console.error('Erro ao carregar total:', error);
        }
    };

    const handleNewSuccess = () => {
        setShowNewForm(false);
        setShowSuccessMessage(true);
        carregarTotal();
        setTimeout(() => setShowSuccessMessage(false), 3000);
    };

    const handleCloseForm = () => {
        setShowExitConfirm(true);
    };

    const handleConfirmClose = () => {
        setShowExitConfirm(false);
        setShowNewForm(false);
    };

    const handleCancelClose = () => {
        setShowExitConfirm(false);
    };

    useEffect(() => {
        carregarTotal();
    }, []);

    return (
        <div className="home-container">
            <div className="dashboard-header">
                <h1>Dashboard</h1>
                <div className="total-gasto">
                    <span>Total Gasto: </span>
                    <strong>R$ {totalGasto.toFixed(2)}</strong>
                </div>
            </div>

            <div className="assinaturas-container">
                <AssinaturaList onUpdate={carregarTotal} />
            </div>

            {/* Floating Action Button */}
            <button 
                className="fab"
                onClick={() => setShowNewForm(true)}
                title="Nova Assinatura"
            >
                <FaPlus />
            </button>

            {/* Modal de Nova Assinatura */}
            {showNewForm && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <button 
                            className="modal-close"
                            onClick={handleCloseForm}
                            title="Fechar"
                        >
                            <FaTimes />
                        </button>
                        <div className="modal-body">
                            <h2>Nova Assinatura</h2>
                            <AssinaturaForm onSuccess={handleNewSuccess} />
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de Confirmação de Saída */}
            {showExitConfirm && (
                <div className="modal-overlay">
                    <div className="modal-content modal-confirm-exit">
                        <h2>Confirmar Saída</h2>
                        <p>
                            Tem certeza que deseja sair?<br />As alterações não salvas serão perdidas.
                        </p>
                        <div className="modal-actions">
                            <button 
                                className="btn btn-secondary"
                                onClick={handleCancelClose}
                            >
                                Cancelar
                            </button>
                            <button 
                                className="btn btn-danger"
                                onClick={handleConfirmClose}
                            >
                                Sair sem Salvar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Mensagem de Sucesso */}
            {showSuccessMessage && (
                <div className="toast-message success">
                    Assinatura salva com sucesso!
                </div>
            )}
        </div>
    );
}
