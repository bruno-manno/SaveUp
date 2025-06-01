import React, { useState, useEffect, useRef } from 'react';
import { criarAssinatura, atualizarAssinatura } from '../api';
import DatePicker, { registerLocale } from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import ptBR from 'date-fns/locale/pt-BR';

registerLocale('pt-BR', ptBR);

export default function AssinaturaForm({ assinatura, onSuccess, onCancel }) {
    const [formData, setFormData] = useState({
        nome_assinatura: '',
        valor: '',
        vencimento: null,
        metodo_pagamento: 'CARTAO',
        frequencia: 'MENSAL',
        tipo: 'PESSOAL',
        dependentes: 0,
        data_inicial: null,
        data_final: null
    });
    const [erro, setErro] = useState('');
    const [dateRangeError, setDateRangeError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const formRef = useRef(null);

    // Efeito para carregar os dados da assinatura ao entrar no modo de edição
    useEffect(() => {
        if (assinatura) {
            // Mapping from potential old values/text to database ENUM values
            const paymentMethodMap = {
                'CARTAO': 'CARTAO',
                'CRT': 'CARTAO',
                'PIX': 'PIX',
                'BOLETO': 'BOLETO',
                'BOL': 'BOLETO',
                'TRANSFERENCIA': 'TRANSFERENCIA',
                'DEBITO': 'TRANSFERENCIA', // Map frontend text "Débito Automático" to DB value
                'DBT': 'TRANSFERENCIA',
            };
            // Mapping from potential old values/text to database ENUM values
            const frequencyMap = {
                'MENSAL': 'MENSAL',
                'MENS': 'MENSAL',
                'ANUAL': 'ANUAL',
                'ANUA': 'ANUAL',
                'SEMANAL': 'SEMANAL',
                'SEMESTRAL': 'PERSONALIZADO', // Map frontend "Semestral" to DB value
                'SEME': 'PERSONALIZADO',
                'PERSONALIZADO': 'PERSONALIZADO',
                'PERS': 'PERSONALIZADO',
                'TRIMESTRAL': 'PERSONALIZADO', // Map frontend "Trimestral" to DB value
                'TRIM': 'PERSONALIZADO',
            };
            // Mapping from potential old values/text to database ENUM values
            const subscriptionTypeMap = {
                'PESSOAL': 'PESSOAL',
                'FAMILIAR': 'FAMILIAR',
                'ENTRETENIMENTO': 'PESSOAL', // Map frontend options to PESSOAL as they are not in DB ENUM
                'ENTE': 'PESSOAL',
                'ENTR': 'PESSOAL',
                'PRODUTIVIDADE': 'PESSOAL',
                'PROD': 'PESSOAL',
                'EDUCACAO': 'PESSOAL',
                'EDUC': 'PESSOAL',
                'SAUDE': 'PESSOAL',
                'SAUD': 'PESSOAL',
                'OUTROS': 'PESSOAL',
                'OUTR': 'PESSOAL',
            };

            setFormData({
                ...assinatura,
                metodo_pagamento: paymentMethodMap[assinatura.metodo_pagamento] || 'CARTAO', // Default to a valid ENUM value
                frequencia: frequencyMap[assinatura.frequencia] || 'MENSAL', // Default to a valid ENUM value
                tipo: subscriptionTypeMap[assinatura.tipo] || 'PESSOAL', // Default to a valid ENUM value
                vencimento: assinatura.vencimento ? new Date(assinatura.vencimento) : null,
                data_inicial: assinatura.data_inicial ? new Date(assinatura.data_inicial) : null,
                data_final: assinatura.data_final ? new Date(assinatura.data_final) : null
            });
        } else {
            // Reinicia o formulário para novas entradas se não estiver editando
            setFormData({
                nome_assinatura: '',
                valor: '',
                vencimento: null,
                metodo_pagamento: 'CARTAO', // Use database ENUM value
                frequencia: 'MENSAL', // Use database ENUM value
                tipo: 'PESSOAL', // Use database ENUM value
                dependentes: 0,
                data_inicial: null,
                data_final: null
            });
        }
        // Limpa qualquer erro de intervalo de datas ao alternar entre editar/novo ou carregar dados iniciais
        setDateRangeError('');
        setErro(''); // Também limpa o erro geral
    }, [assinatura]);

    // Valida o intervalo de datas sempre que data_inicial ou data_final mudar
    useEffect(() => {
        if (formData.frequencia === 'PERSONALIZADO') {
             if (formData.data_inicial && formData.data_final) {
                if (formData.data_inicial > formData.data_final) {
                    setDateRangeError('A Data Final não pode ser anterior à Data Inicial.');
                } else {
                    setDateRangeError('');
                }
            } else if (formData.data_inicial || formData.data_final) {
                 // Se uma data for selecionada, mas não a outra no modo personalizado
                 setDateRangeError('Selecione ambas as datas inicial e final para frequência personalizada.');
            } else {
                 setDateRangeError(''); // Limpa o erro se for personalizado, mas sem datas selecionadas
            }
        } else {
             setDateRangeError(''); // Limpa o erro se não for personalizado
        }
    }, [formData.data_inicial, formData.data_final, formData.frequencia]);


    const handleChange = (e) => {
        const { name, value } = e.target;
        
        if (name === 'valor') {
            // Replace comma with dot for internal storage
            let numericValue = value.replace(',', '.');
            
            // Remove any non-numeric characters except decimal point
            numericValue = numericValue.replace(/[^\d.]/g, '');
            
            // Ensure only one decimal point
            const parts = numericValue.split('.');
            if (parts.length > 2) {
                numericValue = parts[0] + '.' + parts.slice(1).join('');
            }
            
            // Limit to two decimal places
            if (parts.length === 2 && parts[1].length > 2) {
                numericValue = parts[0] + '.' + parts[1].substring(0, 2);
            }
            
            setFormData(prev => ({
                ...prev,
                [name]: numericValue
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    // Lida com as mudanças de data separadamente, pois o DatePicker passa objetos Date
    const handleDateChange = (date, name) => {
        setFormData(prev => ({
            ...prev, 
            [name]: date
        }));
        // A lógica de validação agora está no useEffect acima
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErro(''); // Limpa o erro geral no início do envio
        setDateRangeError(''); // Limpa o erro de intervalo de datas no início do envio
        setIsLoading(true);

        // --- Validação do Lado do Cliente ---
        let isValid = true;
        let generalErrorMessage = '';

        // Verificação de campos obrigatórios (básica)
        if (!formData.nome_assinatura || !formData.valor || !formData.vencimento) {
            generalErrorMessage = 'Por favor, preencha todos os campos obrigatórios.';
            isValid = false;
        }

        // Validação específica para frequência PERSONALIZADO
        if (formData.frequencia === 'PERSONALIZADO') {
            if (!formData.data_inicial || !formData.data_final) {
                 generalErrorMessage = 'Para frequência personalizada, preencha as datas inicial e final.';
                 isValid = false;
            } else if (formData.data_inicial > formData.data_final) {
                generalErrorMessage = 'Erro de Data: A Data Inicial não pode ser posterior à Data Final.';
                isValid = false;
            }
        }

         if (!isValid) {
             setErro(generalErrorMessage);
             setIsLoading(false);
             // Rola para o topo do formulário
             if (formRef.current) {
                 formRef.current.scrollTo({
                     top: 0,
                     behavior: 'smooth'
                 });
             }
             return; // Impede o envio se a validação falhar
         }
        // --- Fim da Validação do Lado do Cliente ---


        const dataToSend = {
            ...formData,
            // Garante que as datas sejam convertidas para strings ISO apenas se forem objetos Date válidos
            valor: parseFloat(formData.valor), // Garante que o valor seja um número
            dependentes: parseInt(formData.dependentes, 10), // Garante que dependentes seja um número inteiro
            vencimento: formData.vencimento instanceof Date && !isNaN(formData.vencimento) ? formData.vencimento.toISOString().split('T')[0] : null,
            data_inicial: formData.data_inicial instanceof Date && !isNaN(formData.data_inicial) ? formData.data_inicial.toISOString().split('T')[0] : null,
            data_final: formData.data_final instanceof Date && !isNaN(formData.data_final) ? formData.data_final.toISOString().split('T')[0] : null
        };

        try {
            if (assinatura) {
                await atualizarAssinatura(assinatura.id_assinatura, dataToSend);
            } else {
                await criarAssinatura(dataToSend);
            }
            if (!assinatura) {
                // Reinicia o formulário apenas se criar um novo com sucesso
                setFormData({
                    nome_assinatura: '',
                    valor: '',
                    vencimento: null,
                    metodo_pagamento: 'CARTAO', // Use database ENUM value
                    frequencia: 'MENSAL', // Use database ENUM value
                    tipo: 'PESSOAL', // Use database ENUM value
                    dependentes: 0,
                    data_inicial: null,
                    data_final: null
                });
            }
            if (onSuccess) onSuccess();
        } catch (error) {
            console.error('API Error:', error);
            setErro('Erro ao salvar assinatura. Verifique os dados e tente novamente.');
        } finally {
            setIsLoading(false);
             // Rola para o topo do formulário em caso de erro da API também
             if (erro && formRef.current) {
                 formRef.current.scrollTo({
                     top: 0,
                     behavior: 'smooth'
                 });
             }
        }
    };

    return (
        <form ref={formRef} onSubmit={handleSubmit} className="assinatura-form">
            {erro && <div className="error-message">{erro}</div>}
            
            <div className="form-group">
                <label className="form-label">Nome da Assinatura</label>
                <input
                    type="text"
                    name="nome_assinatura"
                    value={formData.nome_assinatura}
                    onChange={handleChange}
                    className="form-input"
                    required
                />
            </div>

            <div className="form-group">
                <label className="form-label">Valor</label>
                <input
                    type="text"
                    name="valor"
                    value={formData.valor}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="0,00"
                    pattern="^\d*[,.]?\d{0,2}$"
                    inputMode="decimal"
                    onWheel={(e) => e.target.blur()}
                    required
                />
            </div>

            <div className="form-group">
                <label className="form-label">Data de Vencimento</label>
                <DatePicker
                    selected={formData.vencimento}
                    onChange={(date) => handleDateChange(date, 'vencimento')}
                    dateFormat="dd/MM/yyyy"
                    locale="pt-BR"
                    className="form-input"
                    required
                    peekNextMonth
                    showMonthDropdown
                    showYearDropdown
                    dropdownMode="select"
                    placeholderText="dd/mm/aaaa"
                />
            </div>

            <div className="form-group">
                <label className="form-label">Método de Pagamento</label>
                <select
                    name="metodo_pagamento"
                    value={formData.metodo_pagamento}
                    onChange={handleChange}
                    className="form-input"
                    required
                >
                    <option value="CARTAO">Cartão de Crédito</option>
                    <option value="TRANSFERENCIA">Débito Automático</option>
                    <option value="BOLETO">Boleto</option>
                    <option value="PIX">PIX</option>
                </select>
            </div>

            <div className="form-group">
                <label className="form-label">Frequência</label>
                <select
                    name="frequencia"
                    value={formData.frequencia}
                    onChange={handleChange}
                    className="form-input"
                    required
                >
                    <option value="MENSAL">Mensal</option>
                    <option value="PERSONALIZADO">Trimestral</option>
                    <option value="SEMANAL">Semanal</option>
                    <option value="PERSONALIZADO">Semestral</option>
                    <option value="ANUAL">Anual</option>
                    <option value="PERSONALIZADO">Personalizado</option>
                </select>
            </div>

            {formData.frequencia === 'PERSONALIZADO' && (
                <>
                    <div className="form-group">
                        <label className="form-label">Data Inicial</label>
                        <DatePicker
                            selected={formData.data_inicial}
                            onChange={(date) => handleDateChange(date, 'data_inicial')}
                            dateFormat="dd/MM/yyyy"
                            locale="pt-BR"
                            className="form-input"
                            required
                            peekNextMonth
                            showMonthDropdown
                            showYearDropdown
                            dropdownMode="select"
                             placeholderText="dd/mm/aaaa"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Data Final</label>
                        <DatePicker
                            selected={formData.data_final}
                            onChange={(date) => handleDateChange(date, 'data_final')}
                            dateFormat="dd/MM/yyyy"
                            locale="pt-BR"
                            className="form-input"
                            required
                            peekNextMonth
                            showMonthDropdown
                            showYearDropdown
                            dropdownMode="select"
                             placeholderText="dd/mm/aaaa"
                        />
                        {dateRangeError && <div className="date-range-error">{dateRangeError}</div>}
                    </div>
                </>
            )}

            <div className="form-group">
                <label className="form-label">Tipo</label>
                <select
                    name="tipo"
                    value={formData.tipo}
                    onChange={handleChange}
                    className="form-input"
                    required
                >
                    <option value="PESSOAL">Entretenimento</option>
                    <option value="PESSOAL">Produtividade</option>
                    <option value="PESSOAL">Educação</option>
                    <option value="PESSOAL">Saúde</option>
                    <option value="PESSOAL">Outros</option>
                    <option value="FAMILIAR">Familiar</option>
                </select>
            </div>

            <div className="form-group">
                <label className="form-label">Número de Dependentes</label>
                <input
                    type="number"
                    name="dependentes"
                    value={formData.dependentes}
                    onChange={handleChange}
                    className="form-input"
                    min="0"
                    required
                />
            </div>

            <div className="form-actions">
                {onCancel && (
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={onCancel}
                        disabled={isLoading}
                    >
                        Cancelar
                    </button>
                )}
                <button
                    type="submit"
                    className={`btn btn-primary ${ (erro || dateRangeError) && 'btn-validation-error' }`}
                    disabled={isLoading}
                >
                    {isLoading ? 'Salvando...' : assinatura ? 'Atualizar' : 'Adicionar'}
                </button>
            </div>
        </form>
    );
}
