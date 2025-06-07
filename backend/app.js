const express = require('express');
const cors = require('cors');
const config = require('./config');
require('./jobs/atualizarVencimentos');
require('./jobs/sendMonthlySummaryEmail');

// Importação das rotas
const usuarioRoutes = require('./routes/usuarioRoutes');
const assinaturaRoutes = require('./routes/assinaturaRoutes');
const notificacaoRoutes = require('./routes/notificacaoRoutes');
const relatorioRoutes = require('./routes/relatorioRoutes');
const configuracaoRoutes = require('./routes/configuracaoRoutes'); 
const logAssinaturaRoutes = require('./routes/logAssinaturaRoutes');
const sugestaoIaRoutes = require('./routes/sugestaoIaRoutes');
const authRoutes = require('./routes/authRoutes');

// Inicializa o app
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Rotas
app.use('/auth', authRoutes);
app.use('/usuarios', usuarioRoutes);
app.use('/assinaturas', assinaturaRoutes);
app.use('/notificacoes', notificacaoRoutes);
app.use('/relatorios', relatorioRoutes);
app.use('/configuracoes', configuracaoRoutes);
app.use('/log-assinatura', logAssinaturaRoutes);
app.use('/sugestoes-ia', sugestaoIaRoutes);

app.use((req, res, next) => {
  console.log('Requisição recebida:', req.method, req.originalUrl);
  next();
});

// Inicia o servidor
const PORT = 3001;
app.listen(PORT, () => {
    console.log(`✅ Servidor rodando na porta ${PORT}`);
});

// Middleware para lidar com erros genéricos
app.use((err, req, res, next) => {
    console.error(err.stack); // Loga no console
    res.status(500).send('Erro interno no servidor');
  });