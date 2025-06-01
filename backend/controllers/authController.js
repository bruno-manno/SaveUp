const Usuario = require('../models/usuarioModel');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const validarEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

const validarSenha = (senha) => {
    const requirements = {
        length: senha.length >= 8,
        uppercase: /[A-Z]/.test(senha),
        lowercase: /[a-z]/.test(senha),
        number: /[0-9]/.test(senha),
        special: /[!@#$%^&*(),.?":{}|<>]/.test(senha)
    };

    return {
        valido: Object.values(requirements).every(req => req === true),
        requirements
    };
};

// Função para gerar tokens
const generateTokens = (userId) => {
    const accessToken = jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        { expiresIn: '15m' } // Access token expires in 15 minutes
    );

    const refreshToken = jwt.sign(
        { id: userId },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: '7d' } // Refresh token expires in 7 days
    );

    return { accessToken, refreshToken };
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

    const validacaoSenha = validarSenha(senha);
    if (!validacaoSenha.valido) {
        return res.status(400).json({ 
            message: 'A senha não atende aos requisitos mínimos de segurança.' 
        });
    }

    // Usa o modelo para criar o usuário
    Usuario.criar({ nome, email, senha }, (err) => {
        if (err) {
            if (err.message === 'Email já está em uso') {
                return res.status(400).json({ message: err.message });
            }
            console.error('Erro ao registrar usuário:', err);
            return res.status(500).json({ 
                message: 'Erro ao registrar usuário.' 
            });
        }
        return res.status(201).json({ 
            message: 'Usuário registrado com sucesso.' 
        });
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

    // Usa o modelo para buscar o usuário
    Usuario.buscarPorEmail(email, (err, results) => {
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

        const { accessToken, refreshToken } = generateTokens(usuario.id_usuario);

        // Remove a senha do objeto do usuário
        const { senha_hash, ...usuarioSemSenha } = usuario;

        res.json({ 
            accessToken,
            refreshToken,
            usuario: usuarioSemSenha
        });
    });
};

exports.refreshToken = (req, res) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
        return res.status(400).json({ message: 'Refresh token é obrigatório' });
    }

    try {
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        const { accessToken, refreshToken: newRefreshToken } = generateTokens(decoded.id);

        res.json({
            accessToken,
            refreshToken: newRefreshToken
        });
    } catch (error) {
        return res.status(401).json({ message: 'Refresh token inválido ou expirado' });
    }
};
