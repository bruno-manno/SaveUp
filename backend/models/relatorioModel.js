const db = require('../db');

const Relatorio = {
    gerarRelatorio: (id_usuario, callback) => {
        db.query('SELECT SUM(valor) as total FROM assinatura WHERE id_usuario = ?', 
            [id_usuario], callback);
    }
};

module.exports = Relatorio;
