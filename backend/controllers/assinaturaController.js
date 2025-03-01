const Assinatura = require('../models/assinaturaModel');

exports.criarAssinatura = (req, res) => {
    Assinatura.criar(req.body, (err) => {
        if (err) res.status(500).json(err);
        else res.status(201).send('Assinatura cadastrada com sucesso');
    });
};

exports.listarAssinaturas = (req, res) => {
    const { id_usuario } = req.query;
    Assinatura.listarPorUsuario(id_usuario, (err, results) => {
        if (err) res.status(500).json(err);
        else res.json(results);
    });
};
