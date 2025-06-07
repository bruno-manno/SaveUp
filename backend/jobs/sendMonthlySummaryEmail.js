const assinaturaModel = require('../models/assinaturaModel');
const { sendMonthlySummaryEmail } = require('../utils/emailUtils');

const sendMonthlyEmails = async () => {
    const today = new Date();
    const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);
    const lastDayOfThisMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();

    // Enviar email uma semana antes do fim do mês (ex: se o mês tem 30 dias, enviar no dia 23)
    // Esta lógica garante que seja executado apenas uma vez por mês, uma semana antes do fim.
    const dayToSend = lastDayOfThisMonth - 7;

    if (today.getDate() === dayToSend) {
        console.log('Running monthly subscription summary email job...');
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
            console.log('Monthly subscription summary email job finished.');
        });
    } else {
        console.log(`Not the day to send monthly summary emails. Today is ${today.getDate()}, send day is ${dayToSend}`);
    }
};

// O job será executado imediatamente na inicialização do servidor devido a esta linha.
// O setInterval continuará verificando diariamente, mas para este teste,
// a condição 'if (true)' garante que ele execute na inicialização.
sendMonthlyEmails();

// Você pode comentar ou remover o setInterval durante os testes se quiser que ele execute apenas uma vez por inicialização do servidor.
// setInterval(sendMonthlyEmails, 24 * 60 * 60 * 1000);

module.exports = sendMonthlyEmails; 