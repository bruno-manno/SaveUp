const Usuario = require('../models/usuarioModel');

exports.criarUsuario = (req, res) => {
    Usuario.criar(req.body, (err) => {
        if (err) res.status(500).json(err);
        else res.status(201).send('Usuário criado com sucesso');
    });
};

exports.listarUsuarios = (req, res) => {
    Usuario.listar((err, results) => {
        if (err) res.status(500).json(err);
        else res.json(results);
    });
};
