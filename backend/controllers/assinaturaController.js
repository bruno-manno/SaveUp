const assinaturaModel = require('../models/assinaturaModel');
const LogAssinatura = require('../models/logAssinaturaModel');
const GastosAnuais = require('../models/gastosAnuaisModel');
const { calcularProximoVencimento, validarPeriodo } = require('../utils/dateUtils');

exports.getAll = (req, res) => {
  const id_usuario = req.user.id;

  assinaturaModel.getByUser(id_usuario, (err, results) => {
    if (err) {
      console.error('Erro ao buscar assinaturas:', err);
      return res.status(500).json({ 
        message: 'Erro ao buscar assinaturas.' 
      });
    }
    res.json(results);
  });
};

exports.create = (req, res) => {
  const { 
    nome_assinatura, 
    valor, 
    vencimento, 
    metodo_pagamento, 
    frequencia, 
    tipo,
    data_inicial,
    data_final 
  } = req.body;

  if (!nome_assinatura || !valor || !vencimento || !metodo_pagamento || !frequencia || !tipo) {
    return res.status(400).json({ 
      message: 'Todos os campos obrigatórios devem ser preenchidos.' 
    });
  }

  if (valor <= 0) {
    return res.status(400).json({ 
      message: 'O valor deve ser maior que zero.' 
    });
  }

  const dataVencimento = new Date(vencimento);
  if (isNaN(dataVencimento.getTime())) {
    return res.status(400).json({ 
      message: 'Data de vencimento inválida.' 
    });
  }

  // Validação específica para frequência personalizada
  if (frequencia === 'PERSONALIZADO') {
    const validacao = validarPeriodo(data_inicial, data_final);
    if (!validacao.valido) {
      return res.status(400).json({ 
        message: validacao.erro 
      });
    }
  }

  const nova = { 
    ...req.body, 
    id_usuario: req.user.id,
    valor: parseFloat(valor)
  };

  assinaturaModel.create(nova, (err, result) => {
    if (err) {
      console.error('Erro ao criar assinatura:', err);
      return res.status(500).json({ 
        message: 'Erro ao criar assinatura.' 
      });
    }

    // Registra o log de criação
    const id_assinatura = result.insertId;
    const detalhes = `Criada assinatura "${nome_assinatura}" com valor R$ ${valor}`;
    LogAssinatura.registrar(id_assinatura, 'CRIAR', detalhes, (logErr) => {
      if (logErr) {
        console.error('Erro ao registrar log de criação:', logErr);
        // Não falha a operação se o log falhar
      }
    });

    res.status(201).json({ 
      message: 'Assinatura criada com sucesso.',
      id_assinatura: id_assinatura
    });
  });
};

exports.update = (req, res) => {
  const id_assinatura = req.params.id;

  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ 
      message: 'Dados para atualização não informados.' 
    });
  }

  if (req.body.valor !== undefined && req.body.valor <= 0) {
    return res.status(400).json({ 
      message: 'O valor deve ser maior que zero.' 
    });
  }

  if (req.body.vencimento) {
    const dataVencimento = new Date(req.body.vencimento);
    if (isNaN(dataVencimento.getTime())) {
      return res.status(400).json({ 
        message: 'Data de vencimento inválida.' 
      });
    }
  }

  // Store isPaymentUpdate flag and remove it from updateData
  const isPaymentUpdate = req.body.isPaymentUpdate;
  const { id_assinatura: _, id_usuario: __, criado_em: ___, isPaymentUpdate: ____, ...updateData } = req.body;

  // First get the current subscription to check if it's a payment update
  assinaturaModel.getById(id_assinatura, (err, results) => {
    if (err) {
      console.error('Erro ao buscar assinatura:', err);
      return res.status(500).json({ 
        message: 'Erro ao buscar assinatura.' 
      });
    }

    if (results.length === 0) {
      return res.status(404).json({ 
        message: 'Assinatura não encontrada.' 
      });
    }

    const currentAssinatura = results[0];

    // Check if this is a payment update (vencimento is being updated)
    // Only update yearly expenses if this is a payment update (marked as paid)
    if (updateData.vencimento && 
        updateData.vencimento !== currentAssinatura.vencimento && 
        isPaymentUpdate) {
      // Update yearly expenses
      GastosAnuais.atualizarTotalAnual(currentAssinatura.id_usuario, currentAssinatura.valor, (err) => {
        if (err) {
          console.error('Erro ao atualizar gastos anuais:', err);
          // Continue with the update even if yearly expenses update fails
        }
      });
    }

    // Proceed with the subscription update
    assinaturaModel.update(id_assinatura, updateData, (err, result) => {
      if (err) {
        console.error('Erro ao atualizar assinatura:', err);
        return res.status(500).json({ 
          message: 'Erro ao atualizar assinatura.' 
        });
      }

      // Log the update
      let detalhes = '';

      const oldVencimento = new Date(currentAssinatura.vencimento).toISOString().split('T')[0];
      const newVencimento = new Date(updateData.vencimento).toISOString().split('T')[0];

      if (updateData.vencimento && oldVencimento !== newVencimento) {
        detalhes += `Vencimento: de ${oldVencimento} --> ${newVencimento}`;
      }
      
      if (isPaymentUpdate) {
        if (detalhes) {
          detalhes = `Pagamento Registrado | ${detalhes}`;
        } else {
          detalhes = 'Pagamento Registrado';
        }
      }

      LogAssinatura.registrar(id_assinatura, 'ATUALIZAR', detalhes, (logErr) => {
        if (logErr) {
          console.error('Erro ao registrar log de atualização:', logErr);
          // Don't fail the operation if logging fails
        }
      });

      res.json({ 
        message: 'Assinatura atualizada com sucesso.' 
      });
    });
  });
};

exports.remove = (req, res) => {
  const id_assinatura = req.params.id;

  // Primeiro, busca a assinatura para registrar detalhes no log
  assinaturaModel.getById(id_assinatura, (err, results) => {
    if (err) {
      console.error('Erro ao buscar assinatura:', err);
      return res.status(500).json({ 
        message: 'Erro ao buscar assinatura.' 
      });
    }

    if (results.length === 0) {
      return res.status(404).json({ 
        message: 'Assinatura não encontrada.' 
      });
    }

    const assinatura = results[0];

    // Remove a assinatura
    assinaturaModel.remove(id_assinatura, (err) => {
      if (err) {
        console.error('Erro ao excluir assinatura:', err);
        return res.status(500).json({ 
          message: 'Erro ao excluir assinatura.' 
        });
      }

      // Registra o log de remoção
      const detalhes = `Removida assinatura "${assinatura.nome_assinatura}"`;
      LogAssinatura.registrar(id_assinatura, 'REMOVER', detalhes, (logErr) => {
        if (logErr) {
          console.error('Erro ao registrar log de remoção:', logErr);
          // Não falha a operação se o log falhar
        }
      });

      res.json({ 
        message: 'Assinatura removida com sucesso.' 
      });
    });
  });
};

exports.getAssinaturasParaBanner = (req, res) => {
  const id_usuario = req.user.id;

  assinaturaModel.getAssinaturasParaBannerNotificacao(id_usuario, (err, results) => {
    if (err) {
      console.error('Erro ao buscar assinaturas para banner de notificação:', err);
      return res.status(500).json({ 
        message: 'Erro ao buscar assinaturas para banner de notificação.' 
      });
    }
    res.json(results);
  });
};
