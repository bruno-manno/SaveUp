const SugestaoIa = require('../models/sugestaoIaModel');

exports.criarSugestao = (req, res) => {
    const { id_usuario, descricao } = req.body;
    SugestaoIa.criar(id_usuario, descricao, (err) => {
        if (err) res.status(500).json(err);
        else res.status(201).send('Sugestão registrada');
    });
};

exports.listarSugestoes = (req, res) => {
    const { id_usuario } = req.params;
    SugestaoIa.listarPorUsuario(id_usuario, (err, results) => {
        if (err) res.status(500).json(err);
        else res.json(results);
    });
};
