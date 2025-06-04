const db = require('../db');

exports.getByUser = (id_usuario, callback) => {
  db.query('SELECT * FROM assinatura WHERE id_usuario = ?', [id_usuario], callback);
};

exports.getById = (id_assinatura, callback) => {
  db.query('SELECT * FROM assinatura WHERE id_assinatura = ?', [id_assinatura], callback);
};

exports.create = (assinatura, callback) => {
  const { 
    id_usuario, 
    nome_assinatura, 
    valor, 
    vencimento, 
    metodo_pagamento, 
    frequencia, 
    tipo, 
    dependentes,
    data_inicial,
    data_final,
    descricao,
    categoria
  } = assinatura;
  
  db.query(
    `INSERT INTO assinatura 
     (id_usuario, nome_assinatura, valor, vencimento, metodo_pagamento, 
      frequencia, tipo, dependentes, data_inicial, data_final,
      descricao, categoria) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id_usuario, nome_assinatura, valor, vencimento, metodo_pagamento, 
     frequencia, tipo, dependentes, data_inicial, data_final,
     descricao, categoria],
    callback
  );
};

exports.update = (id_assinatura, assinatura, callback) => {
  db.query('UPDATE assinatura SET ? WHERE id_assinatura = ?', [assinatura, id_assinatura], callback);
};

exports.remove = (id_assinatura, callback) => {
  db.query('DELETE FROM assinatura WHERE id_assinatura = ?', [id_assinatura], callback);
};

exports.atualizarVencimento = (id_assinatura, novaData, callback) => {
  db.query(
    'UPDATE assinatura SET vencimento = ? WHERE id_assinatura = ?',
    [novaData, id_assinatura],
    callback
  );
};

exports.getAssinaturasVencidas = (callback) => {
  const hoje = new Date().toISOString().split('T')[0];
  db.query(
    'SELECT * FROM assinatura WHERE vencimento <= ?',
    [hoje],
    callback
  );
};

exports.verificarPropriedade = (id_assinatura, id_usuario, callback) => {
  db.query(
    'SELECT 1 FROM assinatura WHERE id_assinatura = ? AND id_usuario = ?',
    [id_assinatura, id_usuario],
    (err, results) => {
      if (err) return callback(err);
      callback(null, results.length > 0);
    }
  );
};
