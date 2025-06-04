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
    // Replace with your actual DB/model logic
    // Example: LogModel.getAllAssinaturaLogs((err, logs) => { ... });
    db.query('SELECT * FROM log_assinatura', (err, results) => {
        if (err) return res.status(500).json({ message: 'Erro ao buscar logs de assinaturas.' });
        res.json(results);
    });
};
