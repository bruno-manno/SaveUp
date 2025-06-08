import React, { useEffect, useState, forwardRef, useImperativeHandle, useCallback } from 'react';
import { listarAssinaturas, deletarAssinatura, atualizarAssinatura } from '../api';
import { FaEdit, FaTimes, FaRegTrashAlt, FaCheck } from 'react-icons/fa';
import AssinaturaForm from './AssinaturaForm';

// Função auxiliar para formatar capitalização do texto
const formatText = (text, isSubscriptionName = false) => {
  if (!text) return '';
  if (isSubscriptionName) return text; // Keep subscription names as is

  // Mapeamento específico para métodos de pagamento
  const paymentMethodMap = {
    'CARTAO': 'Cartão de Crédito',
    'TRANSFERENCIA': 'Débito Automático',
    'BOLETO': 'Boleto',
    'PIX': 'PIX'
  };

  // Se for um método de pagamento, retorna o texto formatado
  if (paymentMethodMap[text]) {
    return paymentMethodMap[text];
  }

  // Para outros textos, aplica a capitalização padrão
  const lower = text.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
};

// Manter nomes de assinaturas como estão

// Função auxiliar para formatar data como dd/mm/yy
const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Month is 0-indexed
  const year = String(date.getFullYear()).slice(-2);
  return `${day}/${month}/${year}`;
};

// Mês é indexado em 0

// Função auxiliar para calcular próxima data de vencimento
const calculateNextDueDate = (currentDueDate, frequency, dataInicial, dataFinal) => {
  const date = new Date(currentDueDate);
  // Garantir que a data seja tratada em horário local para evitar problemas de fuso horário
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
        // Garantir que as datas sejam tratadas em horário local para cálculo de duração
        startDate.setMinutes(startDate.getMinutes() + startDate.getTimezoneOffset());
        endDate.setMinutes(endDate.getMinutes() + endDate.getTimezoneOffset());

        const durationInDays = Math.ceil(Math.abs(endDate - startDate) / (1000 * 60 * 60 * 24));
        date.setDate(date.getDate() + durationInDays);
      } else {
        // Não é possível calcular próxima data sem datas inicial e final para personalizado
        console.error('Missing initial or final date for personalized frequency');
        return null;
      }
      break;
    default:
      return null; // Não deveria acontecer com frequências válidas
  }
  // Retorna data no formato YYYY-MM-DD
  return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
};

export default forwardRef(function AssinaturaList({ onUpdate }, ref) {
  const [assinaturas, setAssinaturas] = useState([]);
  const [erro, setErro] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [updatingId, setUpdatingId] = useState(null); // Estado para rastrear qual item está sendo marcado como pago

  // Carrega a lista de assinaturas
  const refreshList = useCallback(async () => {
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
  }, [onUpdate]);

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

      // Cria um objeto de assinatura atualizado com o novo vencimento
      const updatedAssinatura = {
        ...assinatura,
        vencimento: nextDueDate
      };

      // Chama a API de atualização (excluindo id, user_id e created_at)
      const { id_assinatura, id_usuario, criado_em, ...dataToSend } = updatedAssinatura;
      await atualizarAssinatura(id_assinatura, dataToSend, true); // Pass isPaymentUpdate como um parâmetro separado

      // Atualiza a lista para mostrar a nova data de vencimento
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
  }, [refreshList]);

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
                .slice() // Cria uma cópia superficial para evitar modificar o estado original diretamente
                .sort((a, b) => new Date(a.vencimento) - new Date(b.vencimento)) // Ordena por data de vencimento
                .map((assinatura) => {
                  const now = new Date();
                  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()); // Obtém a data de hoje à meia-noite
                  const vencimentoDate = new Date(assinatura.vencimento);
                  // Normaliza vencimentoDate para meia-noite para comparação
                  const vencimentoDateMidnight = new Date(vencimentoDate.getFullYear(), vencimentoDate.getMonth(), vencimentoDate.getDate());

                  const isPastDue = vencimentoDateMidnight < today;

                  const isDueThisMonth = 
                    vencimentoDate.getFullYear() === now.getFullYear() &&
                    vencimentoDate.getMonth() === now.getMonth() &&
                    vencimentoDateMidnight >= today; // Garante que está no mês atual e não já passou hoje

                  let rowClassName = '';
                  if (isPastDue) {
                    rowClassName = 'assinatura-vencida';
                  } else if (isDueThisMonth) {
                    rowClassName = 'assinatura-mes-atual';
                  }

                  // Verifica se a assinatura está sendo atualizada atualmente
                  const isUpdating = updatingId === assinatura.id_assinatura;

                  return (
                    <tr key={assinatura.id_assinatura} className={rowClassName}>
                      <td>{formatText(assinatura.nome_assinatura, true)}</td>
                      <td>R$ {parseFloat(assinatura.valor).toFixed(2)}</td>
                      <td>{formatDate(assinatura.vencimento)}</td>
                      <td>{assinatura.is_trial ? "Trial" : formatText(assinatura.metodo_pagamento)}</td>
                      <td>{formatText(assinatura.frequencia)}</td>
                      <td>{formatText(assinatura.tipo)}</td>
                      <td>{assinatura.dependentes}</td>
                      <td className="text-center">
                        <button
                          className={`btn btn-sm ${isUpdating ? 'btn-secondary' : 'btn-success'}`}
                          onClick={() => handleMarkAsPaid(assinatura)}
                          disabled={isUpdating}
                          title="Marcar como Pago"
                        >
                          {isUpdating ? '...' : <FaCheck />}
                        </button>
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => handleEdit(assinatura.id_assinatura)}
                          title="Editar"
                        >
                          <FaEdit />
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => setShowDeleteConfirm(assinatura.id_assinatura)}
                          disabled={isDeleting}
                          title="Remover"
                        >
                          <FaRegTrashAlt />
                        </button>
                      </td>
                    </tr>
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
