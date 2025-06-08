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
    is_trial
  } = assinatura;
  
  db.query(
    `INSERT INTO assinatura 
     (id_usuario, nome_assinatura, valor, vencimento, metodo_pagamento, 
      frequencia, tipo, dependentes, data_inicial, data_final, is_trial) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id_usuario, nome_assinatura, valor, vencimento, metodo_pagamento, 
     frequencia, tipo, dependentes, data_inicial, data_final, is_trial],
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

exports.getAssinaturasProximoMesParaEmail = (callback) => {
  const sql = `
    SELECT 
        a.id_assinatura,
        a.nome_assinatura,
        a.valor,
        a.vencimento,
        u.id_usuario,
        u.nome AS user_nome,
        u.email AS user_email,
        u.receber_notificacoes
    FROM assinatura a
    JOIN usuario u ON a.id_usuario = u.id_usuario
    WHERE u.receber_notificacoes = TRUE
      AND MONTH(a.vencimento) = MONTH(DATE_ADD(CURDATE(), INTERVAL 1 MONTH))
      AND YEAR(a.vencimento) = YEAR(DATE_ADD(CURDATE(), INTERVAL 1 MONTH))
    ORDER BY u.id_usuario, a.vencimento;
  `;
  db.query(sql, callback);
};

exports.getAssinaturasParaBannerNotificacao = (id_usuario, callback) => {
  const sql = `
    SELECT 
        a.id_assinatura,
        a.nome_assinatura,
        a.vencimento,
        a.valor,
        u.id_usuario,
        u.receber_notificacoes,
        u.dias_antecedencia_notificacao
    FROM assinatura a
    JOIN usuario u ON a.id_usuario = u.id_usuario
    WHERE u.id_usuario = ?
      AND u.receber_notificacoes = TRUE
      AND a.vencimento > CURDATE()
      AND a.vencimento <= DATE_ADD(CURDATE(), INTERVAL u.dias_antecedencia_notificacao DAY)
    ORDER BY a.vencimento;
  `;
  db.query(sql, [id_usuario], callback);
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
