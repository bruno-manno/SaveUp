const db = require('../db');

const Assinatura = {
    criar: (assinatura, callback) => {
        const { id_usuario, nome, valor, vencimento, metodo_pagamento } = assinatura;
        db.query('INSERT INTO assinatura (id_usuario, nome_assinatura, valor, vencimento, metodo_pagamento) VALUES (?, ?, ?, ?, ?)',
            [id_usuario, nome, valor, vencimento, metodo_pagamento], callback);
    },

    listarPorUsuario: (id_usuario, callback) => {
        db.query('SELECT * FROM assinatura WHERE id_usuario = ?', [id_usuario], callback);
    },

    atualizar: (id, assinatura, callback) => {
        const { nome, valor, vencimento, metodo_pagamento } = assinatura;
        db.query('UPDATE assinatura SET nome_assinatura = ?, valor = ?, vencimento = ?, metodo_pagamento = ? WHERE id_assinatura = ?',
            [nome, valor, vencimento, metodo_pagamento, id], callback);
    },

    deletar: (id, callback) => {
        db.query('DELETE FROM assinatura WHERE id_assinatura = ?', [id], callback);
    }
};

module.exports = Assinatura;
