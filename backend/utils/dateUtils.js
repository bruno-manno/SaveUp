/**
 * Utilitários para manipulação de datas
 */

/**
 * Calcula a próxima data de vencimento baseada na frequência
 * @param {Date} dataAtual - Data atual de vencimento
 * @param {string} frequencia - Frequência da assinatura (MENSAL, ANUAL, SEMANAL, PERSONALIZADO)
 * @param {Object} [opcoes] - Opções adicionais para frequência personalizada
 * @param {Date} [opcoes.dataInicial] - Data inicial para cálculo de período personalizado
 * @param {Date} [opcoes.dataFinal] - Data final para cálculo de período personalizado
 * @returns {Date} Nova data de vencimento
 */
exports.calcularProximoVencimento = (dataAtual, frequencia, opcoes = {}) => {
  const novaData = new Date(dataAtual);
  
  switch (frequencia) {
    case 'SEMANAL':
      novaData.setDate(novaData.getDate() + 7);
      break;
    case 'MENSAL':
      novaData.setMonth(novaData.getMonth() + 1);
      break;
    case 'ANUAL':
      novaData.setFullYear(novaData.getFullYear() + 1);
      break;
    case 'PERSONALIZADO':
      if (!opcoes.dataInicial || !opcoes.dataFinal) {
        throw new Error('Datas inicial e final são obrigatórias para frequência personalizada');
      }
      
      const dataInicial = new Date(opcoes.dataInicial);
      const dataFinal = new Date(opcoes.dataFinal);
      
      // Calcula a diferença em milissegundos
      const diferencaMs = dataFinal.getTime() - dataInicial.getTime();
      
      // Adiciona o mesmo intervalo à data atual
      novaData.setTime(novaData.getTime() + diferencaMs);
      break;
    default:
      throw new Error('Frequência inválida');
  }
  
  return novaData;
};

/**
 * Calcula o período entre duas datas em dias
 * @param {Date} dataInicial - Data inicial
 * @param {Date} dataFinal - Data final
 * @returns {number} Número de dias entre as datas
 */
exports.calcularPeriodoEmDias = (dataInicial, dataFinal) => {
  const diffTime = Math.abs(dataFinal - dataInicial);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};
