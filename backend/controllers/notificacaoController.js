const Notificacao = require('../models/notificacaoModel');

exports.criarNotificacao = (req, res) => {
    Notificacao.criar(req.body, (err) => {
        if (err) res.status(500).json(err);
        else res.status(201).send('Notificação cadastrada');
    });
};

exports.listarNotificacoes = (req, res) => {
    const { id_usuario } = req.query;
    Notificacao.listar(id_usuario, (err, results) => {
        if (err) res.status(500).json(err);
        else res.json(results);
    });
};
