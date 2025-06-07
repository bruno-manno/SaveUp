const assinaturaModel = require('../models/assinaturaModel');
const { sendMonthlySummaryEmail } = require('../utils/emailUtils');

const sendMonthlyEmails = async () => {
    const today = new Date();
    const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);
    const lastDayOfThisMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();

    // Send email one week before the month ends (e.g., if month has 30 days, send on 23rd)
    // This logic ensures it runs only once per month, a week before it ends.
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

// The job will run immediately on server start due to this line.
// The setInterval will continue to check daily, but for this test,
// the 'if (true)' condition ensures it runs on startup.
sendMonthlyEmails();

// You can comment out or remove the setInterval during testing if you only want it to run once per server start.
// setInterval(sendMonthlyEmails, 24 * 60 * 60 * 1000);

module.exports = sendMonthlyEmails; 