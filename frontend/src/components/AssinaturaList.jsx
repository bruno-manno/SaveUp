import React, { useEffect, useState, forwardRef, useImperativeHandle } from 'react';
import { listarAssinaturas, deletarAssinatura } from '../api';
import { FaEdit, FaTimes, FaRegTrashAlt } from 'react-icons/fa';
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

export default forwardRef(function AssinaturaList({ onUpdate }, ref) {
  const [assinaturas, setAssinaturas] = useState([]);
  const [erro, setErro] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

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
                <th style={{ width: '50px', minWidth: '50px', whiteSpace: 'nowrap' }}></th>
              </tr>
            </thead>
            <tbody>
              {assinaturas.map((assinatura) => (
                <React.Fragment key={assinatura.id_assinatura}>
                  {editingId === assinatura.id_assinatura ? (
                    null
                  ) : (
                    <tr>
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
                      <td style={{ textAlign: 'center', width: '50px', minWidth: '50px', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '5px' }}>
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
                          >
                            <FaRegTrashAlt />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal for editing Assinatura */}
      {editingId !== null && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button 
              className="modal-close"
              onClick={() => setEditingId(null)}
              title="Fechar"
            >
              <FaTimes />
            </button>
            <div className="modal-body">
              <h2>Editar Assinatura</h2>
              <AssinaturaForm 
                assinatura={assinaturas.find(sub => sub.id_assinatura === editingId)}
                onSuccess={handleEditSuccess}
                onCancel={() => setEditingId(null)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmação de exclusão */}
      {showDeleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Confirmar Exclusão</h2>
            <p>Tem certeza que deseja excluir esta assinatura?</p>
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
