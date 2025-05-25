const db = require('../db');

const Relatorio = {
  gerarTotalPorUsuario: (id_usuario, callback) => {
    const sql = 'SELECT SUM(valor) AS total FROM assinatura WHERE id_usuario = ?';
    db.query(sql, [id_usuario], callback);
  }
};

module.exports = Relatorio;
