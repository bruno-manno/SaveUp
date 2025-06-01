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

/**
 * Valida o período entre duas datas
 * @param {Date} dataInicial - Data inicial
 * @param {Date} dataFinal - Data final
 * @returns {Object} Resultado da validação
 */
exports.validarPeriodo = (dataInicial, dataFinal) => {
    if (!dataInicial || !dataFinal) {
        return {
            valido: false,
            erro: 'Datas inicial e final são obrigatórias'
        };
    }

    const inicio = new Date(dataInicial);
    const fim = new Date(dataFinal);

    if (isNaN(inicio.getTime()) || isNaN(fim.getTime())) {
        return {
            valido: false,
            erro: 'Datas inválidas'
        };
    }

    if (fim <= inicio) {
        return {
            valido: false,
            erro: 'A data final deve ser posterior à data inicial'
        };
    }

    const diffTime = Math.abs(fim - inicio);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 7) {
        return {
            valido: false,
            erro: 'O período entre as datas inicial e final deve ser de pelo menos 7 dias'
        };
    }

    return {
        valido: true,
        periodo: diffDays
    };
};
