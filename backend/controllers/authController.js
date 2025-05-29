const db = require('../models/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const validarEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

exports.register = (req, res) => {
    const { nome, email, senha } = req.body;

    // Validação dos campos
    if (!nome || !email || !senha) {
        return res.status(400).json({ 
            message: 'Nome, e-mail e senha são obrigatórios.' 
        });
    }

    if (!validarEmail(email)) {
        return res.status(400).json({ 
            message: 'Por favor, insira um e-mail válido.' 
        });
    }

    if (senha.length < 8) {
        return res.status(400).json({ 
            message: 'A senha deve ter pelo menos 8 caracteres.' 
        });
    }

    // Verifica se o email já está em uso
    db.query('SELECT * FROM usuario WHERE email = ?', [email], (err, results) => {
        if (err) {
            console.error('Erro ao verificar email:', err);
            return res.status(500).json({ 
                message: 'Erro ao verificar email.' 
            });
        }

        if (results.length > 0) {
            return res.status(400).json({ 
                message: 'Este email já está em uso.' 
            });
        }

        // Cria o hash da senha
        const hash = bcrypt.hashSync(senha, 10);

        // Insere o usuário
        db.query(
            'INSERT INTO usuario (nome, email, senha_hash) VALUES (?, ?, ?)',
            [nome, email, hash],
            (err) => {
                if (err) {
                    console.error('Erro ao registrar usuário:', err);
                    return res.status(500).json({ 
                        message: 'Erro ao registrar usuário.' 
                    });
                }
                return res.status(201).json({ 
                    message: 'Usuário registrado com sucesso.' 
                });
            }
        );
    });
};

exports.login = (req, res) => {
    const { email, senha } = req.body;

    // Validação dos campos
    if (!email || !senha) {
        return res.status(400).json({ 
            message: 'E-mail e senha são obrigatórios.' 
        });
    }

    if (!validarEmail(email)) {
        return res.status(400).json({ 
            message: 'Por favor, insira um e-mail válido.' 
        });
    }

    db.query('SELECT * FROM usuario WHERE email = ?', [email], (err, results) => {
        if (err) {
            console.error('Erro ao buscar usuário:', err);
            return res.status(500).json({ 
                message: 'Erro no servidor.' 
            });
        }

        if (results.length === 0) {
            return res.status(401).json({ 
                message: 'Email ou senha inválidos.' 
            });
        }

        const usuario = results[0];
        const match = bcrypt.compareSync(senha, usuario.senha_hash);

        if (!match) {
            return res.status(401).json({ 
                message: 'Email ou senha inválidos.' 
            });
        }

        const token = jwt.sign(
            { id: usuario.id_usuario },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        // Remove a senha do objeto do usuário
        const { senha_hash, ...usuarioSemSenha } = usuario;

        res.json({ 
            token,
            usuario: usuarioSemSenha
        });
    });
};
