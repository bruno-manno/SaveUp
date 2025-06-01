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
