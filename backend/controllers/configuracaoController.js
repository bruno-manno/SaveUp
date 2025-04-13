const Configuracao = require('../models/configuracaoModel');

exports.listarConfiguracoes = (req, res) => {
    Configuracao.listar((err, results) => {
        if (err) res.status(500).json(err);
        else res.json(results);
    });
};

exports.atualizarConfiguracao = (req, res) => {
    const { chave, valor } = req.body;
    Configuracao.atualizar(chave, valor, (err) => {
        if (err) res.status(500).json(err);
        else res.send(`Configuração '${chave}' atualizada.`);
    });
};
