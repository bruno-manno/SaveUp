const assinaturaModel = require('../models/assinaturaModel');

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
  const { nome_assinatura, valor, vencimento, metodo_pagamento, frequencia, tipo } = req.body;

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
    res.status(201).json({ 
      message: 'Assinatura criada com sucesso.',
      id: result.insertId
    });
  });
};

exports.update = (req, res) => {
  const id = req.params.id;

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

  assinaturaModel.update(id, req.body, (err) => {
    if (err) {
      console.error('Erro ao atualizar assinatura:', err);
      return res.status(500).json({ 
        message: 'Erro ao atualizar assinatura.' 
      });
    }
    res.json({ 
      message: 'Assinatura atualizada com sucesso.' 
    });
  });
};

exports.remove = (req, res) => {
  const id = req.params.id;

  assinaturaModel.remove(id, (err) => {
    if (err) {
      console.error('Erro ao excluir assinatura:', err);
      return res.status(500).json({ 
        message: 'Erro ao excluir assinatura.' 
      });
    }
    res.json({ 
      message: 'Assinatura removida com sucesso.' 
    });
  });
};
