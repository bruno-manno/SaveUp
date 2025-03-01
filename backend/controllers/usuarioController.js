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

exports.atualizarUsuario = (req, res) => {
    const { id } = req.params;
    Usuario.atualizar(id, req.body, (err) => {
        if (err) res.status(500).json(err);
        else res.send('Usuário atualizado com sucesso');
    });
};

exports.deletarUsuario = (req, res) => {
    const { id } = req.params;
    Usuario.deletar(id, (err) => {
        if (err) res.status(500).json(err);
        else res.send('Usuário removido com sucesso');
    });
};
