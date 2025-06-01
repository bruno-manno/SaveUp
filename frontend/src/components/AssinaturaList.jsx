import React, { useEffect, useState, forwardRef, useImperativeHandle } from 'react';
import { listarAssinaturas, deletarAssinatura } from '../api';
import { FaEdit, FaTrash, FaTimes } from 'react-icons/fa';
import AssinaturaForm from './AssinaturaForm';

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
        <table className="assinaturas-table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Valor</th>
              <th>Vencimento</th>
              <th>Método</th>
              <th>Frequência</th>
              <th>Tipo</th>
              <th>Dependentes</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {assinaturas.map((assinatura) => (
              <React.Fragment key={assinatura.id_assinatura}>
                {editingId === assinatura.id_assinatura ? (
                  null
                ) : (
                  <tr>
                    <td>{assinatura.nome_assinatura}</td>
                    <td>R$ {parseFloat(assinatura.valor).toFixed(2)}</td>
                    <td>{new Date(assinatura.vencimento).toLocaleDateString()}</td>
                    <td>{assinatura.metodo_pagamento}</td>
                    <td>
                      {assinatura.frequencia}
                      {assinatura.frequencia === 'PERSONALIZADO' && assinatura.data_inicial && assinatura.data_final && (
                        <span>
                          ({Math.ceil(Math.abs(new Date(assinatura.data_final) - new Date(assinatura.data_inicial)) / (1000 * 60 * 60 * 24))} dias)
                        </span>
                      )}
                    </td>
                    <td>{assinatura.tipo}</td>
                    <td>{assinatura.dependentes}</td>
                    <td>
                      <button 
                        className="btn btn-icon"
                        onClick={() => handleEdit(assinatura.id_assinatura)}
                        title="Editar"
                      >
                        <FaEdit />
                      </button>
                      <button 
                        className="btn btn-icon"
                        onClick={() => setShowDeleteConfirm(assinatura.id_assinatura)}
                        title="Excluir"
                      >
                        <FaTrash />
                      </button>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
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
