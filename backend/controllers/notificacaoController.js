const Notificacao = require('../models/notificacaoModel');

exports.criarNotificacao = (req, res) => {
    const notificacao = {
        ...req.body,
        id_usuario: req.user.id // Usa o ID do usuário do token
    };
    
    Notificacao.criar(notificacao, (err) => {
        if (err) res.status(500).json(err);
        else res.status(201).send('Notificação criada com sucesso');
    });
};

exports.listarNotificacoes = (req, res) => {
    // Usa o ID do usuário do token em vez do query param
    Notificacao.listar(req.user.id, (err, results) => {
        if (err) res.status(500).json(err);
        else res.json(results);
    });
};

exports.atualizarNotificacao = (req, res) => {
    const { id } = req.params;
    // Verifica se a notificação pertence ao usuário
    Notificacao.verificarPropriedade(id, req.user.id, (err, pertence) => {
        if (err) return res.status(500).json(err);
        if (!pertence) return res.status(403).send('Não autorizado');
        
        Notificacao.atualizar(id, req.body, (err) => {
            if (err) res.status(500).json(err);
            else res.send('Notificação atualizada com sucesso');
        });
    });
};

exports.deletarNotificacao = (req, res) => {
    const { id } = req.params;
    // Verifica se a notificação pertence ao usuário
    Notificacao.verificarPropriedade(id, req.user.id, (err, pertence) => {
        if (err) return res.status(500).json(err);
        if (!pertence) return res.status(403).send('Não autorizado');
        
        Notificacao.deletar(id, (err) => {
            if (err) res.status(500).json(err);
            else res.send('Notificação removida com sucesso');
        });
    });
};
