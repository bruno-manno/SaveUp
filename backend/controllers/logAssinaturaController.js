const db = require('../db');
const LogAssinatura = require('../models/logAssinaturaModel');
const Assinatura = require('../models/assinaturaModel');

exports.listarLogs = (req, res) => {
    const { id_assinatura } = req.params;
    
    // Verifica se a assinatura pertence ao usuário
    Assinatura.verificarPropriedade(id_assinatura, req.user.id, (err, pertence) => {
        if (err) return res.status(500).json(err);
        if (!pertence) return res.status(403).send('Não autorizado');
        
        LogAssinatura.listarPorAssinatura(id_assinatura, (err, results) => {
            if (err) res.status(500).json(err);
            else res.json(results);
        });
    });
};

exports.getAllAssinaturaLogs = (req, res) => {
    // Join com a tabela assinatura para obter o nome da assinatura
    db.query(`
        SELECT l.*, a.nome_assinatura 
        FROM log_assinatura l
        LEFT JOIN assinatura a ON l.id_assinatura = a.id_assinatura
        ORDER BY l.data_log DESC
    `, (err, results) => {
        if (err) return res.status(500).json({ message: 'Erro ao buscar logs de assinaturas.' });
        res.json(results);
    });
};
