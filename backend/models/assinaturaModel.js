const db = require('./db');

exports.getByUser = (id_usuario, callback) => {
  db.query('SELECT * FROM assinatura WHERE id_usuario = ?', [id_usuario], callback);
};

exports.create = (assinatura, callback) => {
  const { id_usuario, nome_assinatura, valor, vencimento, metodo_pagamento, frequencia, tipo, dependentes } = assinatura;
  db.query(
    `INSERT INTO assinatura 
     (id_usuario, nome_assinatura, valor, vencimento, metodo_pagamento, frequencia, tipo, dependentes) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [id_usuario, nome_assinatura, valor, vencimento, metodo_pagamento, frequencia, tipo, dependentes],
    callback
  );
};

exports.update = (id, assinatura, callback) => {
  db.query('UPDATE assinatura SET ? WHERE id_assinatura = ?', [assinatura, id], callback);
};

exports.remove = (id, callback) => {
  db.query('DELETE FROM assinatura WHERE id_assinatura = ?', [id], callback);
};
