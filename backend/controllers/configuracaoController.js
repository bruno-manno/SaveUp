const Configuracao = require('../models/configuracaoModel');
const Usuario = require('../models/usuarioModel');

exports.listarConfiguracoes = (req, res) => {
    // Verifica se o usuário tem permissão para ver configurações globais
    Usuario.verificarPermissao(req.user.id, 'admin', (err, temPermissao) => {
        if (err) return res.status(500).json(err);
        if (!temPermissao) return res.status(403).send('Não autorizado');
        
        Configuracao.listar((err, results) => {
            if (err) res.status(500).json(err);
            else res.json(results);
        });
    });
};

exports.atualizarConfiguracao = (req, res) => {
    const { chave, valor } = req.body;
    
    // Verifica se o usuário tem permissão para atualizar configurações
    Usuario.verificarPermissao(req.user.id, 'admin', (err, temPermissao) => {
        if (err) return res.status(500).json(err);
        if (!temPermissao) return res.status(403).send('Não autorizado');
        
        Configuracao.atualizar(chave, valor, (err) => {
            if (err) res.status(500).json(err);
            else res.send(`Configuração '${chave}' atualizada.`);
        });
    });
};
