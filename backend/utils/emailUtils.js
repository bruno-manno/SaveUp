const formData = require('form-data');
const Mailgun = require('mailgun.js');
const config = require('../config');

const mailgun = new Mailgun(formData);
const mg = mailgun.client({
    username: 'api',
    key: config.MAILGUN_API_KEY
});

const sendDueDateNotification = async (recipientEmail, userName, subscriptionName, dueDate) => {
    if (!config.MAILGUN_API_KEY || !config.MAILGUN_DOMAIN) {
        console.warn('Mailgun API Key or Domain not configured. Skipping email notification.');
        return;
    }

    const subject = `Lembrete de Vencimento: ${subscriptionName}`;
    const text = `Olá ${userName},

Este é um lembrete de que sua assinatura de ${subscriptionName} vence em ${dueDate}. 
Por favor, certifique-se de ter fundos suficientes ou tomar as medidas necessárias.

Atenciosamente,
Equipe SaveUp`;

    try {
        await mg.messages.create(config.MAILGUN_DOMAIN, {
            from: `SaveUp <noreply@${config.MAILGUN_DOMAIN}>`,
            to: [recipientEmail],
            subject: subject,
            text: text,
            // html: '<h1>Testing Mailgun</h1>'
        });
        console.log(`Email de notificação de vencimento enviado para ${recipientEmail} para ${subscriptionName}`);
    } catch (error) {
        console.error(`Erro ao enviar e-mail de notificação de vencimento para ${recipientEmail}:`, error);
    }
};

const sendMonthlySummaryEmail = async (recipientEmail, userName, subscriptions) => {
    if (!config.MAILGUN_API_KEY || !config.MAILGUN_DOMAIN) {
        console.warn('Mailgun API Key or Domain not configured. Skipping monthly summary email.');
        return;
    }

    let subscriptionsList = '';
    if (subscriptions && subscriptions.length > 0) {
        subscriptionsList = subscriptions.map(sub => 
            `- ${sub.nome_assinatura} (Vencimento: ${new Date(sub.vencimento).toLocaleDateString('pt-BR')}, Valor: R$ ${parseFloat(sub.valor).toFixed(2).replace('.', ',')})`
        ).join('\n');
    } else {
        subscriptionsList = 'Nenhuma assinatura próxima ao vencimento para o próximo mês.';
    }

    const subject = 'Seu Resumo Mensal de Assinaturas - SaveUp';
    const text = `Olá ${userName},

Este é o seu resumo de assinaturas para o próximo mês:

${subscriptionsList}

Organize-se e economize com SaveUp!

Atenciosamente,
Sua equipe SaveUp`;

    try {
        await mg.messages.create(config.MAILGUN_DOMAIN, {
            from: `SaveUp <noreply@${config.MAILGUN_DOMAIN}>`,
            to: [recipientEmail],
            subject: subject,
            text: text,
        });
        console.log(`Email de resumo mensal enviado para ${recipientEmail}`);
    } catch (error) {
        console.error(`Erro ao enviar e-mail de resumo mensal para ${recipientEmail}:`, error);
    }
};

module.exports = {
    sendDueDateNotification,
    sendMonthlySummaryEmail
}; 