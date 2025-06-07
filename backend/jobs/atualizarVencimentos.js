const assinaturaModel = require('../models/assinaturaModel');
const LogAssinatura = require('../models/logAssinaturaModel');
const { calcularProximoVencimento, validarPeriodo } = require('../utils/dateUtils');

/**
 * Atualiza as datas de vencimento das assinaturas que já venceram
 */
async function atualizarVencimentos() {
  try {
    // === Lógica para atualizar vencimentos de assinaturas expiradas ===
    assinaturaModel.getAssinaturasVencidas((err, assinaturasVencidas) => {
      if (err) {
        console.error('Erro ao buscar assinaturas vencidas:', err);
        return;
      }

      assinaturasVencidas.forEach(assinatura => {
        const opcoes = assinatura.frequencia === 'PERSONALIZADO' 
          ? { 
              dataInicial: assinatura.data_inicial,
              dataFinal: assinatura.data_final
            }
          : {};

        const novaData = calcularProximoVencimento(
          new Date(assinatura.vencimento),
          assinatura.frequencia,
          opcoes
        );

        if (assinatura.frequencia === 'PERSONALIZADO') {
          const validacao = validarPeriodo(assinatura.data_inicial, assinatura.data_final);
          if (!validacao.valido) {
            console.error(`Erro na assinatura ${assinatura.id_assinatura}: ${validacao.erro}`);
            return;
          }
        }

        assinaturaModel.atualizarVencimento(
          assinatura.id_assinatura,
          novaData.toISOString().split('T')[0],
          (err) => {
            if (err) {
              console.error('Erro ao atualizar vencimento:', err);
              return;
            }

            const detalhes = `Vencimento atualizado automaticamente: ${assinatura.vencimento} -> ${novaData.toISOString().split('T')[0]}`;
            LogAssinatura.registrar(
              assinatura.id_assinatura,
              'ATUALIZAR',
              detalhes,
              (logErr) => {
                if (logErr) {
                  console.error('Erro ao registrar log de atualização:', logErr);
                }
              }
            );
          }
        );
      });
    });

  } catch (error) {
    console.error('Erro ao executar atualização de vencimentos:', error);
  }
}

// Executa a atualização diariamente à meia-noite
setInterval(atualizarVencimentos, 24 * 60 * 60 * 1000);

// Executa imediatamente ao iniciar o servidor
atualizarVencimentos();

module.exports = atualizarVencimentos;
