const Assinatura = require('../models/assinaturaModel');

exports.criarAssinatura = (req, res) => {
    Assinatura.criar(req.body, (err) => {
        if (err) res.status(500).json(err);
        else res.status(201).send('Assinatura criada com sucesso');
    });
};

exports.listarAssinaturas = (req, res) => {
    const { id_usuario } = req.query;
    Assinatura.listarPorUsuario(id_usuario, (err, results) => {
        if (err) res.status(500).json(err);
        else res.json(results);
    });
};

exports.atualizarAssinatura = (req, res) => {
    const { id } = req.params;
    Assinatura.atualizar(id, req.body, (err) => {
        if (err) res.status(500).json(err);
        else res.send('Assinatura atualizada com sucesso');
    });
};

exports.deletarAssinatura = (req, res) => {
    const { id } = req.params;
    Assinatura.deletar(id, (err) => {
        if (err) res.status(500).json(err);
        else res.send('Assinatura removida com sucesso');
    });
};

const LogAssinatura = require('../models/logAssinaturaModel');

exports.atualizarAssinatura = (req, res) => {
    const { id } = req.params;
    Assinatura.atualizar(id, req.body, (err) => {
        if (err) res.status(500).json(err);
        else {
            LogAssinatura.registrar(id, 'Atualizado', JSON.stringify(req.body), () => {});
            res.send('Assinatura atualizada com sucesso');
        }
    });
};
