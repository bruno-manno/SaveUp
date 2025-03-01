const Notificacao = require('../models/notificacaoModel');

exports.criarNotificacao = (req, res) => {
    Notificacao.criar(req.body, (err) => {
        if (err) res.status(500).json(err);
        else res.status(201).send('Notificação criada com sucesso');
    });
};

exports.listarNotificacoes = (req, res) => {
    const { id_usuario } = req.query;
    Notificacao.listar(id_usuario, (err, results) => {
        if (err) res.status(500).json(err);
        else res.json(results);
    });
};

exports.atualizarNotificacao = (req, res) => {
    const { id } = req.params;
    Notificacao.atualizar(id, req.body, (err) => {
        if (err) res.status(500).json(err);
        else res.send('Notificação atualizada com sucesso');
    });
};

exports.deletarNotificacao = (req, res) => {
    const { id } = req.params;
    Notificacao.deletar(id, (err) => {
        if (err) res.status(500).json(err);
        else res.send('Notificação removida com sucesso');
    });
};
