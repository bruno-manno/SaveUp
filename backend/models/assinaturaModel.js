const db = require('./db');

exports.getByUser = (id_usuario, callback) => {
  db.query('SELECT * FROM assinatura WHERE id_usuario = ?', [id_usuario], callback);
};

exports.getById = (id, callback) => {
  db.query('SELECT * FROM assinatura WHERE id_assinatura = ?', [id], callback);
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
    data_final
  } = assinatura;
  
  db.query(
    `INSERT INTO assinatura 
     (id_usuario, nome_assinatura, valor, vencimento, metodo_pagamento, 
      frequencia, tipo, dependentes, data_inicial, data_final) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id_usuario, nome_assinatura, valor, vencimento, metodo_pagamento, 
     frequencia, tipo, dependentes, data_inicial, data_final],
    callback
  );
};

exports.update = (id, assinatura, callback) => {
  db.query('UPDATE assinatura SET ? WHERE id_assinatura = ?', [assinatura, id], callback);
};

exports.remove = (id, callback) => {
  db.query('DELETE FROM assinatura WHERE id_assinatura = ?', [id], callback);
};
