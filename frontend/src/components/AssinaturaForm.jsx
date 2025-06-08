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
        data_final: null,
        is_trial: false
    });
    const [erro, setErro] = useState('');
    const [dateRangeError, setDateRangeError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [trialWarning, setTrialWarning] = useState('');
    const formRef = useRef(null);

    // Efeito para carregar os dados da assinatura ao entrar no modo de edição
    useEffect(() => {
        if (assinatura) {
            // Mapeamento de valores/textos antigos para valores ENUM do banco de dados
            const paymentMethodMap = {
                'CARTAO': 'CARTAO',
                'CRT': 'CARTAO',
                'PIX': 'PIX',
                'BOLETO': 'BOLETO',
                'BOL': 'BOLETO',
                'TRANSFERENCIA': 'TRANSFERENCIA',
                'DEBITO': 'TRANSFERENCIA', // Mapeia o valor do banco para "Débito Automático" no frontend
                'DBT': 'TRANSFERENCIA',
            };
            // Mapeamento de valores/textos antigos para valores ENUM do banco de dados
            const frequencyMap = {
                'MENSAL': 'MENSAL',
                'ANUAL': 'ANUAL',
                'SEMANAL': 'SEMANAL',
                'PERSONALIZADO': 'PERSONALIZADO',
            };
            
            setFormData({
                ...assinatura,
                metodo_pagamento: paymentMethodMap[assinatura.metodo_pagamento] || 'CARTAO',
                frequencia: frequencyMap[assinatura.frequencia] || 'MENSAL',
                tipo: assinatura.tipo || 'PESSOAL',
                vencimento: assinatura.vencimento ? new Date(assinatura.vencimento) : null,
                data_inicial: assinatura.data_inicial ? new Date(assinatura.data_inicial) : null,
                data_final: assinatura.data_final ? new Date(assinatura.data_final) : null,
                is_trial: assinatura.is_trial || false
            });
        } else {
            // Reinicia o formulário para novas entradas se não estiver editando
            setFormData({
                nome_assinatura: '',
                valor: '',
                vencimento: null,
                metodo_pagamento: 'CARTAO',
                frequencia: 'MENSAL',
                tipo: 'PESSOAL',
                dependentes: 0,
                data_inicial: null,
                data_final: null,
                is_trial: false
            });
        }
        // Limpa qualquer erro de intervalo de datas ao alternar entre editar/novo ou carregar dados iniciais
        setDateRangeError('');
        setErro('');
        setTrialWarning('');
    }, [assinatura]);

    // Efeito para mostrar aviso quando trial é selecionado
    useEffect(() => {
        if (formData.is_trial) {
            setTrialWarning('Lembre-se de preencher o valor que será cobrado após o período de teste.');
        } else {
            setTrialWarning('');
        }
    }, [formData.is_trial]);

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
            // Remove qualquer caractere que não seja número, vírgula ou ponto
            const cleanValue = value.replace(/[^\d,.]/g, '');
            // Garante que só há uma vírgula ou ponto
            const parts = cleanValue.split(/[,.]/);
            if (parts.length > 2) {
                return; // Ignora se houver mais de um separador decimal
            }
            setFormData({
                ...formData,
                [name]: cleanValue
            });
        } else {
            setFormData({
                ...formData,
                [name]: value
            });
        }
    };

    const handleDateChange = (date, name) => {
        setFormData({
            ...formData,
            [name]: date
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setErro('');

        // --- Validação do Lado do Cliente ---
        let isValid = true;
        let generalErrorMessage = '';

        // Verificação de campos obrigatórios (básica)
        if (!formData.nome_assinatura || !formData.valor || !formData.vencimento) {
            generalErrorMessage = 'Por favor, preencha todos os campos obrigatórios.';
            isValid = false;
        }

        // Validação do valor
        const valorNumerico = parseFloat(formData.valor.replace(',', '.'));
        if (isNaN(valorNumerico)) {
            generalErrorMessage = 'O valor informado é inválido.';
            isValid = false;
        } else if (valorNumerico === 0) {
            generalErrorMessage = 'O valor não pode ser zero.';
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
            if (formRef.current) {
                formRef.current.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            }
            return;
        }

        // Prepara os dados para envio
        function formatDateToLocalYYYYMMDD(date) {
            if (!date) return null;
            // Get local date parts
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        }
        const dataToSend = {
            ...formData,
            valor: parseFloat(formData.valor.replace(',', '.')),
            vencimento: formatDateToLocalYYYYMMDD(formData.vencimento),
            data_inicial: formData.data_inicial ? formatDateToLocalYYYYMMDD(formData.data_inicial) : null,
            data_final: formData.data_final ? formatDateToLocalYYYYMMDD(formData.data_final) : null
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
                    metodo_pagamento: 'CARTAO',
                    frequencia: 'MENSAL',
                    tipo: 'PESSOAL',
                    dependentes: 0,
                    data_inicial: null,
                    data_final: null,
                    is_trial: false
                });
            }
            if (onSuccess) onSuccess();
        } catch (error) {
            console.error('API Error:', error);
            setErro('Erro ao salvar assinatura. Verifique os dados e tente novamente.');
        } finally {
            setIsLoading(false);
            if (erro && formRef.current) {
                formRef.current.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            }
        }
    };

    return (
        <form ref={formRef} id="assinatura-form" onSubmit={handleSubmit} className="assinatura-form">
            {erro && <div className="error-message">{erro}</div>}
            {trialWarning && <div className="trial-warning">{trialWarning}</div>}
            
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
                <div className="form-row">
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
                    <label className="form-label checkbox-label">
                        <input
                            type="checkbox"
                            name="is_trial"
                            checked={formData.is_trial}
                            onChange={(e) => setFormData({
                                ...formData,
                                is_trial: e.target.checked
                            })}
                            className="form-checkbox"
                        />
                        <span>Período de Teste</span>
                    </label>
                </div>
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
                    <option value="SEMANAL">Semanal</option>
                    <option value="ANUAL">Anual</option>
                    <option value="PERSONALIZADO">Personalizado</option>
                </select>
            </div>

            <div className="form-group">
                <label className="form-label">Tipo</label>
                <select
                    name="tipo"
                    value={formData.tipo}
                    onChange={handleChange}
                    className="form-input"
                    required
                >
                    <option value="PESSOAL">Pessoal</option>
                    <option value="FAMILIAR">Familiar</option>
                    <option value="EMPRESARIAL">Empresarial</option>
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
                    </div>
                    {dateRangeError && (
                        <div className="error-message">{dateRangeError}</div>
                    )}
                </>
            )}
        </form>
    );
}
