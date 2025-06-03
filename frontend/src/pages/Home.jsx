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
    // Estados para gerenciar o total de gastos, visibilidade de formulários e mensagens
    const [totalGasto, setTotalGasto] = useState(0);
    const [showNewForm, setShowNewForm] = useState(false);
    const [showExitConfirm, setShowExitConfirm] = useState(false);
    const [showSuccessMessage, setShowSuccessMessage] = useState(false);

    // Ref to the AssinaturaList component
    const assinaturaListRef = React.useRef(null);

    // Carrega o total de gastos ao montar o componente
    const carregarTotal = async () => {
        try {
            const total = await getRelatorioTotal();
            setTotalGasto(total);
        } catch (error) {
            console.error('Erro ao carregar total:', error);
        }
    };

    // Lida com o sucesso ao adicionar/atualizar uma nova assinatura
    const handleNewSuccess = () => {
        setShowNewForm(false);
        setShowSuccessMessage(true);
        carregarTotal(); // Recarrega o total após salvar
        // Refresh the subscription list
        if (assinaturaListRef.current) {
            assinaturaListRef.current.refreshList();
        }
        setTimeout(() => setShowSuccessMessage(false), 3000); // Esconde a mensagem após 3 segundos
    };

    // Lida com a tentativa de fechar o formulário de nova assinatura
    const handleCloseForm = () => {
        setShowExitConfirm(true); // Mostra o modal de confirmação de saída
    };

    // Lida com a confirmação de saída sem salvar
    const handleConfirmClose = () => {
        setShowExitConfirm(false);
        setShowNewForm(false);
    };

    // Lida com o cancelamento da saída
    const handleCancelClose = () => {
        setShowExitConfirm(false);
    };

    // Efeito para carregar o total de gastos na montagem do componente
    useEffect(() => {
        carregarTotal();
    }, []);

    return (
        <div className="home-container">
            <div className="dashboard-header">
                <h1>Dashboard</h1>
                <div className="total-gasto">
                    <span>Total Gasto: </span>
                    <strong>R$ {parseFloat(totalGasto || 0).toFixed(2)}</strong>
                </div>
            </div>

            <div className="assinaturas-container">
                <AssinaturaList ref={assinaturaListRef} onUpdate={carregarTotal} />
            </div>

            {/* Botão de Ação Flutuante */}
            <button 
                className="fab"
                onClick={() => setShowNewForm(true)}
                title="Nova Assinatura"
            >
                <FaPlus />
            </button>

            {/* Modal para Nova Assinatura */}
            {showNewForm && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h2>Nova Assinatura</h2>
                            <button 
                                className="modal-close"
                                onClick={handleCloseForm}
                                title="Fechar"
                            >
                                <FaTimes />
                            </button>
                        </div>
                        <div className="modal-body">
                            <AssinaturaForm onSuccess={handleNewSuccess} />
                        </div>
                        <div className="modal-actions">
                            <button 
                                className="btn btn-secondary"
                                onClick={handleCloseForm}
                            >
                                Cancelar
                            </button>
                            <button 
                                type="submit"
                                form="assinatura-form"
                                className="btn btn-primary"
                            >
                                Adicionar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de Confirmação de Saída */}
            {showExitConfirm && (
                <div className="modal-overlay">
                    <div className="modal-content modal-confirm-exit">
                        <div className="modal-header">
                            <h2>Confirmar Saída</h2>
                        </div>
                        <div className="modal-body">
                            <p>
                                Tem certeza que deseja sair?<br />As alterações não salvas serão perdidas.
                            </p>
                        </div>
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
