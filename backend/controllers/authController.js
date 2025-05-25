const db = require('../models/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

exports.register = (req, res) => {
  const { nome, email, senha } = req.body;

  if (!nome || !email || !senha) {
    return res.status(400).send('Nome, e-mail e senha são obrigatórios.');
  }

  const hash = bcrypt.hashSync(senha, 10);

  db.query(
    'INSERT INTO usuario (nome, email, senha_hash) VALUES (?, ?, ?)',
    [nome, email, hash],
    (err) => {
      if (err) {
        console.error('Erro ao registrar usuário:', err);
        return res.status(500).send('Erro ao registrar usuário.');
      }
      return res.status(201).send('Usuário registrado com sucesso.');
    }
  );
};

exports.login = (req, res) => {
  const { email, senha } = req.body;

  if (!email || !senha) {
    return res.status(400).send('E-mail e senha são obrigatórios.');
  }

  db.query('SELECT * FROM usuario WHERE email = ?', [email], (err, results) => {
    if (err) {
      console.error('Erro ao buscar usuário:', err);
      return res.status(500).send('Erro no servidor.');
    }

    if (results.length === 0) {
      return res.status(401).send('Credenciais inválidas.');
    }

    const usuario = results[0];
    const match = bcrypt.compareSync(senha, usuario.senha_hash);

    if (!match) {
      return res.status(401).send('Credenciais inválidas.');
    }

    const token = jwt.sign(
      { id: usuario.id_usuario },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({ token });
  });
};
