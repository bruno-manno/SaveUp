const Usuario = require('../models/usuarioModel');
const auth = require('../middleware/authMiddleware');
const db = require('../db');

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

    db.query(
        'SELECT receber_notificacoes, dias_antecedencia_notificacao, receber_notificacoes_email FROM usuario WHERE id_usuario = ?',
        [id_usuario],
        (err, results) => {
            if (err) {
                console.error('Erro ao buscar configurações de notificação:', err);
                return res.status(500).json({ message: 'Erro ao buscar configurações de notificação.' });
            }

            // If no settings exist (shouldn't happen if user exists, but as a fallback)
            if (!results || results.length === 0) {
                 // This case should ideally not be reached if user exists, but providing default.
                console.warn(`No notification settings found for user id ${id_usuario}. Returning defaults.`);
                return res.json({
                    receber_notificacoes: true,
                    dias_antecedencia_notificacao: 7,
                    receber_notificacoes_email: true
                });
            }

            // Return the settings from the user table
            res.json({
                receber_notificacoes: results[0].receber_notificacoes,
                dias_antecedencia_notificacao: results[0].dias_antecedencia_notificacao,
                receber_notificacoes_email: results[0].receber_notificacoes_email
            });
        }
    );
};

exports.updateNotificationSettings = (req, res) => {
    const id_usuario = req.user.id;
    const { receber_notificacoes, dias_antecedencia_notificacao, receber_notificacoes_email } = req.body;

    // Basic validation
    if (receber_notificacoes === undefined || dias_antecedencia_notificacao === undefined || receber_notificacoes_email === undefined) {
        return res.status(400).json({ message: 'Dados de configuração inválidos.' });
    }
    
    if (typeof receber_notificacoes !== 'boolean' || !Number.isInteger(dias_antecedencia_notificacao) || dias_antecedencia_notificacao < 0 || typeof receber_notificacoes_email !== 'boolean') {
         return res.status(400).json({ message: 'Tipos de dados de configuração inválidos.' });
    }

    Usuario.atualizar(id_usuario, { receber_notificacoes, dias_antecedencia_notificacao, receber_notificacoes_email }, (err) => {
        if (err) {
            console.error('Erro ao atualizar configurações de notificação:', err);
            return res.status(500).json({ message: 'Erro ao atualizar configurações de notificação.' });
        }
        // Send a JSON response on success
        res.json({ message: 'Configurações de notificação atualizadas com sucesso.' });
    });
};
