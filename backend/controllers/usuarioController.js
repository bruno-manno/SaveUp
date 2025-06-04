const Usuario = require('../models/usuarioModel');
const auth = require('../middleware/authMiddleware');

exports.criarUsuario = (req, res) => {
    // Verifica se o usuário tem permissão de admin
    Usuario.verificarPermissao(req.user.id, 'admin', (err, temPermissao) => {
        if (err) return res.status(500).json(err);
        if (!temPermissao) return res.status(403).send('Não autorizado');

        Usuario.criar(req.body, (err) => {
            if (err) {
                if (err.message === 'Email já está em uso') {
                    return res.status(400).json({ message: err.message });
                }
                res.status(500).json(err);
            } else {
                res.status(201).send('Usuário criado com sucesso');
            }
        });
    });
};

exports.listarUsuarios = (req, res) => {
    // Verifica se o usuário tem permissão de admin
    Usuario.verificarPermissao(req.user.id, 'admin', (err, temPermissao) => {
        if (err) return res.status(500).json(err);
        if (!temPermissao) return res.status(403).send('Não autorizado');

        Usuario.listar((err, results) => {
            if (err) res.status(500).json(err);
            else res.json(results);
        });
    });
};

exports.atualizarUsuario = (req, res) => {
    const { id } = req.params;
    
    // Verifica se o usuário tem permissão de admin ou está atualizando seu próprio perfil
    if (id !== req.user.id) {
        Usuario.verificarPermissao(req.user.id, 'admin', (err, temPermissao) => {
            if (err) return res.status(500).json(err);
            if (!temPermissao) return res.status(403).send('Não autorizado');
            
            atualizarUsuario();
        });
    } else {
        atualizarUsuario();
    }

    function atualizarUsuario() {
        Usuario.atualizar(id, req.body, (err) => {
            if (err) {
                if (err.message === 'Email já está em uso') {
                    return res.status(400).json({ message: err.message });
                }
                res.status(500).json(err);
            } else {
                res.send('Usuário atualizado com sucesso');
            }
        });
    }
};

exports.deletarUsuario = (req, res) => {
    const { id } = req.params;
    
    // Verifica se o usuário tem permissão de admin
    Usuario.verificarPermissao(req.user.id, 'admin', (err, temPermissao) => {
        if (err) return res.status(500).json(err);
        if (!temPermissao) return res.status(403).send('Não autorizado');

        Usuario.deletar(id, (err) => {
            if (err) res.status(500).json(err);
            else res.send('Usuário removido com sucesso');
        });
    });
};

exports.getNotificationSettings = (req, res) => {
    const id_usuario = req.user.id;

    Usuario.buscarPorId(id_usuario, (err, results) => {
        if (err) {
            console.error('Erro ao buscar configurações de notificação:', err);
            return res.status(500).json({ message: 'Erro ao buscar configurações de notificação.' });
        }
        if (!results || results.length === 0) {
            return res.status(404).json({ message: 'Usuário não encontrado.' });
        }
        const userSettings = results[0];
        res.json({
            receber_notificacoes: userSettings.receber_notificacoes,
            dias_antecedencia_notificacao: userSettings.dias_antecedencia_notificacao
        });
    });
};

exports.updateNotificationSettings = (req, res) => {
    const id_usuario = req.user.id;
    const { receber_notificacoes, dias_antecedencia_notificacao } = req.body;

    // Basic validation
    if (receber_notificacoes === undefined || dias_antecedencia_notificacao === undefined) {
        return res.status(400).json({ message: 'Dados de configuração inválidos.' });
    }
    
    if (typeof receber_notificacoes !== 'boolean' || !Number.isInteger(dias_antecedencia_notificacao) || dias_antecedencia_notificacao < 0) {
         return res.status(400).json({ message: 'Tipos de dados de configuração inválidos.' });
    }

    Usuario.atualizar(id_usuario, { receber_notificacoes, dias_antecedencia_notificacao }, (err) => {
        if (err) {
            console.error('Erro ao atualizar configurações de notificação:', err);
            return res.status(500).json({ message: 'Erro ao atualizar configurações de notificação.' });
        }
        res.send('Configurações de notificação atualizadas com sucesso.');
    });
};
