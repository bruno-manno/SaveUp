const SugestaoIa = require('../models/sugestaoIaModel');

exports.criarSugestao = (req, res) => {
    const sugestao = {
        ...req.body,
        id_usuario: req.user.id // Usa o ID do usuário do token
    };
    
    SugestaoIa.criar(sugestao, (err) => {
        if (err) res.status(500).json(err);
        else res.status(201).send('Sugestão registrada');
    });
};

exports.listarSugestoes = (req, res) => {
    // Usa o ID do usuário do token em vez do param
    SugestaoIa.listarPorUsuario(req.user.id, (err, results) => {
        if (err) res.status(500).json(err);
        else res.json(results);
    });
};
