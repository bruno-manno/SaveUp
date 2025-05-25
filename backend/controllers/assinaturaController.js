const assinaturaModel = require('../models/assinaturaModel');

exports.getAll = (req, res) => {
  const id_usuario = req.user.id;

  assinaturaModel.getByUser(id_usuario, (err, results) => {
    if (err) {
      console.error('Erro ao buscar assinaturas:', err);
      return res.status(500).send('Erro ao buscar assinaturas');
    }
    res.json(results);
  });
};

exports.create = (req, res) => {
  const { nome_assinatura, valor, vencimento, metodo_pagamento } = req.body;

  if (!nome_assinatura || !valor || !vencimento || !metodo_pagamento) {
    return res.status(400).send('Todos os campos obrigatórios devem ser preenchidos.');
  }

  const nova = { ...req.body, id_usuario: req.user.id };

  assinaturaModel.create(nova, (err) => {
    if (err) {
      console.error('Erro ao criar assinatura:', err);
      return res.status(500).send('Erro ao criar assinatura');
    }
    res.status(201).send('Assinatura criada com sucesso');
  });
};

exports.update = (req, res) => {
  const id = req.params.id;

  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).send('Dados para atualização não informados.');
  }

  assinaturaModel.update(id, req.body, (err) => {
    if (err) {
      console.error('Erro ao atualizar assinatura:', err);
      return res.status(500).send('Erro ao atualizar assinatura');
    }
    res.send('Assinatura atualizada com sucesso');
  });
};

exports.remove = (req, res) => {
  const id = req.params.id;

  assinaturaModel.remove(id, (err) => {
    if (err) {
      console.error('Erro ao excluir assinatura:', err);
      return res.status(500).send('Erro ao excluir assinatura');
    }
    res.send('Assinatura removida com sucesso');
  });
};
