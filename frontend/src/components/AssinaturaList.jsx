import React, { useEffect, useState } from 'react';
import { listarAssinaturas, deletarAssinatura } from '../api';
import { FaEdit, FaTrash } from 'react-icons/fa';
import AssinaturaForm from './AssinaturaForm';

export default function AssinaturaList() {
  const [assinaturas, setAssinaturas] = useState([]);
  const [erro, setErro] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

  // Carrega a lista de assinaturas
  const carregar = async () => {
    setErro('');
    setIsLoading(true);
    try {
      const dados = await listarAssinaturas();
      setAssinaturas(dados);
    } catch (error) {
      setErro('Erro ao carregar assinaturas. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  // Remove uma assinatura pelo ID
  const remover = async (id) => {
    setErro('');
    setIsDeleting(true);
    try {
      await deletarAssinatura(id);
      setShowDeleteConfirm(null);
      await carregar(); // Recarrega a lista após remover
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
    carregar();
  };

  // Efeito para carregar as assinaturas ao montar o componente
  useEffect(() => {
    carregar();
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
        <div className="assinaturas-grid">
          {assinaturas.map((assinatura) => (
            <div key={assinatura.id_assinatura} className="assinatura-card">
              {editingId === assinatura.id_assinatura ? (
                <AssinaturaForm 
                  assinatura={assinatura}
                  onSuccess={handleEditSuccess}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <>
                  <div className="assinatura-header">
                    <h3>{assinatura.nome_assinatura}</h3>
                    <div className="assinatura-actions">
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
                    </div>
                  </div>
                  <div className="assinatura-details">
                    <p><strong>Valor:</strong> R$ {parseFloat(assinatura.valor).toFixed(2)}</p>
                    <p><strong>Vencimento:</strong> {new Date(assinatura.vencimento).toLocaleDateString()}</p>
                    <p><strong>Método:</strong> {assinatura.metodo_pagamento}</p>
                    <p><strong>Frequência:</strong> {assinatura.frequencia}</p>
                    {assinatura.frequencia === 'PERSONALIZADO' && assinatura.data_inicial && assinatura.data_final && (
                      <p>
                        <strong>Período:</strong> {Math.ceil(Math.abs(new Date(assinatura.data_final) - new Date(assinatura.data_inicial)) / (1000 * 60 * 60 * 24))} dias
                      </p>
                    )}
                    <p><strong>Tipo:</strong> {assinatura.tipo}</p>
                    {assinatura.dependentes > 0 && (
                      <p><strong>Dependentes:</strong> {assinatura.dependentes}</p>
                    )}
                  </div>
                </>
              )}
            </div>
          ))}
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
}
