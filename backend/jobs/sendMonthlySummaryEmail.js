const assinaturaModel = require('../models/assinaturaModel');
const { sendMonthlySummaryEmail } = require('../utils/emailUtils');
const config = require('../config');

const sendMonthlyEmails = async () => {
    // Se ENABLE_EMAILS for true, envia imediatamente
    if (!config.ENABLE_EMAILS) {
        const today = new Date();
        const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);
        const lastDayOfThisMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();

        // Enviar email uma semana antes do fim do mês (ex: se o mês tem 30 dias, enviar no dia 23)
        const dayToSend = lastDayOfThisMonth - 7;

        if (today.getDate() !== dayToSend) {
            console.log(`Não é o dia para enviar resumos mensais. Hoje é ${today.getDate()}, dia de envio é ${dayToSend}`);
            return;
        }
    }

    console.log('Executando job de resumo mensal de assinaturas...');
    assinaturaModel.getAssinaturasProximoMesParaEmail((err, assinaturas) => {
        if (err) {
            console.error('Erro ao buscar assinaturas para resumo mensal:', err);
            return;
        }

        const subscriptionsByUser = {};
        assinaturas.forEach(sub => {
            if (sub.receber_notificacoes && sub.user_email) {
                if (!subscriptionsByUser[sub.id_usuario]) {
                    subscriptionsByUser[sub.id_usuario] = {
                        userName: sub.user_nome,
                        userEmail: sub.user_email,
                        subscriptions: []
                    };
                }
                subscriptionsByUser[sub.id_usuario].subscriptions.push(sub);
            }
        });

        for (const userId in subscriptionsByUser) {
            const userData = subscriptionsByUser[userId];
            sendMonthlySummaryEmail(
                userData.userEmail,
                userData.userName,
                userData.subscriptions
            );
        }
        console.log('Job de resumo mensal de assinaturas finalizado.');
    });
};

// Executa imediatamente na inicialização do servidor
sendMonthlyEmails();

// Verifica diariamente
setInterval(sendMonthlyEmails, 24 * 60 * 60 * 1000);

module.exports = sendMonthlyEmails; 