import React, { useEffect, useState, forwardRef, useImperativeHandle } from 'react';
import { listarAssinaturas, deletarAssinatura, atualizarAssinatura } from '../api';
import { FaEdit, FaTimes, FaRegTrashAlt, FaCheck } from 'react-icons/fa';
import AssinaturaForm from './AssinaturaForm';

// Helper function to format text capitalization
const formatText = (text, isSubscriptionName = false) => {
  if (!text) return '';
  if (isSubscriptionName) return text; // Keep subscription names as is
  const lower = text.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
};

// Helper function to format date as dd/mm/yy
const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Month is 0-indexed
  const year = String(date.getFullYear()).slice(-2);
  return `${day}/${month}/${year}`;
};

// Helper function to calculate next due date
const calculateNextDueDate = (currentDueDate, frequency, dataInicial, dataFinal) => {
  const date = new Date(currentDueDate);
  // Ensure date is treated in local time to avoid timezone issues
  date.setMinutes(date.getMinutes() + date.getTimezoneOffset());

  switch (frequency) {
    case 'MENSAL':
      date.setMonth(date.getMonth() + 1);
      break;
    case 'ANUAL':
      date.setFullYear(date.getFullYear() + 1);
      break;
    case 'SEMANAL':
      date.setDate(date.getDate() + 7);
      break;
    case 'PERSONALIZADO':
      if (dataInicial && dataFinal) {
        const startDate = new Date(dataInicial);
        const endDate = new Date(dataFinal);
        // Ensure dates are treated in local time for duration calculation
        startDate.setMinutes(startDate.getMinutes() + startDate.getTimezoneOffset());
        endDate.setMinutes(endDate.getMinutes() + endDate.getTimezoneOffset());

        const durationInDays = Math.ceil(Math.abs(endDate - startDate) / (1000 * 60 * 60 * 24));
        date.setDate(date.getDate() + durationInDays);
      } else {
        // Cannot calculate next date without initial and final dates for personalized
        console.error('Missing initial or final date for personalized frequency');
        return null;
      }
      break;
    default:
      return null; // Should not happen with valid frequencies
  }
  // Return date in YYYY-MM-DD format
  return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
};

export default forwardRef(function AssinaturaList({ onUpdate }, ref) {
  const [assinaturas, setAssinaturas] = useState([]);
  const [erro, setErro] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [updatingId, setUpdatingId] = useState(null); // State to track which item is being marked as paid

  // Carrega a lista de assinaturas
  const refreshList = async () => {
    setErro('');
    setIsLoading(true);
    try {
      const dados = await listarAssinaturas();
      setAssinaturas(dados);
      if (onUpdate) onUpdate();
    } catch (error) {
      setErro('Erro ao carregar assinaturas. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  // Expose refreshList via the ref
  useImperativeHandle(ref, () => ({
    refreshList,
  }));

  // Remove uma assinatura pelo ID
  const remover = async (id) => {
    setErro('');
    setIsDeleting(true);
    try {
      await deletarAssinatura(id);
      setShowDeleteConfirm(null);
      await refreshList();
    } catch (error) {
      setErro('Erro ao remover assinatura. Tente novamente.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Define qual assinatura está sendo editada
  const handleEdit = (id) => {
    setEditingId(id);
  };

  // Lida com o sucesso na edição (fecha o formulário e recarrega a lista)
  const handleEditSuccess = () => {
    setEditingId(null);
    refreshList();
  };

  // Lida com a marcação de assinatura como paga
  const handleMarkAsPaid = async (assinatura) => {
    if (updatingId === assinatura.id_assinatura) return; // Prevent multiple clicks

    setUpdatingId(assinatura.id_assinatura);
    setErro('');

    try {
      const nextDueDate = calculateNextDueDate(
        assinatura.vencimento,
        assinatura.frequencia,
        assinatura.data_inicial,
        assinatura.data_final
      );

      if (!nextDueDate) {
        setErro(`Não foi possível calcular a próxima data de vencimento para ${assinatura.nome_assinatura}`);
        setUpdatingId(null);
        return;
      }

      // Create an updated subscription object with the new vencimento
      const updatedAssinatura = {
        ...assinatura,
        vencimento: nextDueDate,
      };

      // Call the update API (excluding id and user_id and created_at)
      const { id_assinatura, id_usuario, criado_em, ...dataToSend } = updatedAssinatura;
      await atualizarAssinatura(id_assinatura, dataToSend);

      // Refresh the list to show the updated due date
      await refreshList();

    } catch (error) {
      console.error('Erro ao marcar como pago:', error);
      setErro(`Erro ao marcar ${assinatura.nome_assinatura} como pago. Tente novamente.`);
    } finally {
      setUpdatingId(null);
    }
  };

  // Efeito para carregar as assinaturas ao montar o componente
  useEffect(() => {
    refreshList();
  }, []);

  if (isLoading) {
    return <div className="loading-message">Carregando assinaturas...</div>;
  }

  return (
    <div className="assinaturas-list">
      {erro && <div className="error-message">{erro}</div>}
      {assinaturas.length === 0 ? (
        <p className="empty-message">Nenhuma assinatura encontrada.</p>
      ) : (
        <div className="table-responsive-container">
          <table className="assinaturas-table">
            <thead>
              <tr>
                <th style={{ minWidth: '120px', textAlign: 'left', whiteSpace: 'nowrap' }}>Nome</th>
                <th style={{ minWidth: '80px', whiteSpace: 'nowrap' }}>Valor</th>
                <th style={{ minWidth: '100px', whiteSpace: 'nowrap' }}>Vencimento</th>
                <th style={{ minWidth: '100px', whiteSpace: 'nowrap' }}>Método</th>
                <th style={{ minWidth: '100px', whiteSpace: 'nowrap' }}>Frequência</th>
                <th style={{ minWidth: '80px', whiteSpace: 'nowrap' }}>Tipo</th>
                <th style={{ minWidth: '100px', whiteSpace: 'nowrap' }}>Dependentes</th>
                <th style={{ width: '80px', minWidth: '80px', whiteSpace: 'nowrap' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {assinaturas
                .slice() // Create a shallow copy to avoid modifying the original state directly
                .sort((a, b) => new Date(a.vencimento) - new Date(b.vencimento)) // Sort by due date
                .map((assinatura) => {
                  const now = new Date();
                  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()); // Get today's date at midnight
                  const vencimentoDate = new Date(assinatura.vencimento);
                  // Normalize vencimentoDate to midnight for comparison
                  const vencimentoDateMidnight = new Date(vencimentoDate.getFullYear(), vencimentoDate.getMonth(), vencimentoDate.getDate());

                  const isPastDue = vencimentoDateMidnight < today;

                  const isDueThisMonth = 
                    vencimentoDate.getFullYear() === now.getFullYear() &&
                    vencimentoDate.getMonth() === now.getMonth() &&
                    vencimentoDateMidnight >= today; // Ensure it's in the current month and not already passed today

                  let rowClassName = '';
                  if (isPastDue) {
                    rowClassName = 'assinatura-vencida';
                  } else if (isDueThisMonth) {
                    rowClassName = 'assinatura-mes-atual';
                  }

                  // Check if the subscription is currently being updated
                  const isUpdating = updatingId === assinatura.id_assinatura;

                  return (
                    <React.Fragment key={assinatura.id_assinatura}>
                      {editingId === assinatura.id_assinatura ? (
                        null
                      ) : (
                        <tr className={rowClassName}> {/* Apply class based on due date status */}
                          <td style={{ textAlign: 'left', whiteSpace: 'nowrap' }}>{formatText(assinatura.nome_assinatura, true)}</td>
                          <td style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>R$ {parseFloat(assinatura.valor).toFixed(2)}</td>
                          <td style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{formatDate(assinatura.vencimento)}</td>
                          <td style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{formatText(assinatura.metodo_pagamento)}</td>
                          <td style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {formatText(assinatura.frequencia)}
                            {assinatura.frequencia === 'PERSONALIZADO' && assinatura.data_inicial && assinatura.data_final && (
                              <span>
                                ({Math.ceil(Math.abs(new Date(assinatura.data_final) - new Date(assinatura.data_inicial)) / (1000 * 60 * 60 * 24))} dias)
                              </span>
                            )}
                          </td>
                          <td style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{formatText(assinatura.tipo)}</td>
                          <td style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{assinatura.dependentes}</td>
                          <td style={{ textAlign: 'center', width: '80px', minWidth: '80px', whiteSpace: 'nowrap' }}>
                            <div style={{ display: 'flex', justifyContent: 'center', gap: '5px' }}>
                              {/* Mark as Paid Button (visible only if due date is today or in the past) */}
                              {(isPastDue || vencimentoDateMidnight.toDateString() === today.toDateString()) && (
                                <button 
                                  className="btn btn-icon btn-sm"
                                  onClick={() => handleMarkAsPaid(assinatura)}
                                  title="Marcar como Pago"
                                  disabled={isUpdating}
                                >
                                  <FaCheck />
                                </button>
                              )}
                              <button 
                                className="btn btn-icon btn-sm"
                                onClick={() => handleEdit(assinatura.id_assinatura)}
                                title="Editar"
                              >
                                <FaEdit />
                              </button>
                              <button 
                                className="btn btn-icon btn-sm btn-danger"
                                onClick={() => setShowDeleteConfirm(assinatura.id_assinatura)}
                                title="Excluir"
                                disabled={isUpdating}
                              >
                                <FaRegTrashAlt />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal for editing Assinatura */}
      {editingId !== null && (
        <div className="modal-overlay">
          <div className="modal-content">
            {/* Modal Header */}
            <div className="modal-header">
              <h2>Editar Assinatura</h2>
              <button 
                className="modal-close"
                onClick={() => setEditingId(null)}
                title="Fechar"
              >
                <FaTimes />
              </button>
            </div>
            
            {/* Modal Body */}
            <div className="modal-body">
              <AssinaturaForm 
                assinatura={assinaturas.find(sub => sub.id_assinatura === editingId)}
                onSuccess={handleEditSuccess}
                onCancel={() => setEditingId(null)}
              />
            </div>

            {/* Modal Actions (Footer) */}
            <div className="modal-actions">
              <button 
                className="btn btn-secondary"
                onClick={() => setEditingId(null)}
              >
                Cancelar
              </button>
              <button 
                type="submit"
                form="assinatura-form"
                className="btn btn-primary"
              >
                Salvar Alterações
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmação de exclusão */}
      {showDeleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-content">
            {/* Modal Header */}
            <div className="modal-header">
              <h2>Confirmar Exclusão</h2>
            </div>
            {/* Modal Body */}
            <div className="modal-body">
              <p>Tem certeza que deseja excluir esta assinatura?</p>
            </div>
            {/* Modal Actions */}
            <div className="modal-actions">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowDeleteConfirm(null)}
                disabled={isDeleting}
              >
                Cancelar
              </button>
              <button 
                className="btn btn-danger"
                onClick={() => remover(showDeleteConfirm)}
                disabled={isDeleting}
              >
                {isDeleting ? 'Excluindo...' : 'Excluir'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
