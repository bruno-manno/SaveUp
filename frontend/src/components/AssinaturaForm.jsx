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
        tipo: 'ENTRETENIMENTO',
        dependentes: 0,
        data_inicial: null,
        data_final: null
    });
    const [erro, setErro] = useState('');
    const [dateRangeError, setDateRangeError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const formRef = useRef(null);

    useEffect(() => {
        if (assinatura) {
            setFormData({
                ...assinatura,
                vencimento: assinatura.vencimento ? new Date(assinatura.vencimento) : null,
                data_inicial: assinatura.data_inicial ? new Date(assinatura.data_inicial) : null,
                data_final: assinatura.data_final ? new Date(assinatura.data_final) : null
            });
        } else {
            setFormData({
                nome_assinatura: '',
                valor: '',
                vencimento: null,
                metodo_pagamento: 'CARTAO',
                frequencia: 'MENSAL',
                tipo: 'ENTRETENIMENTO',
                dependentes: 0,
                data_inicial: null,
                data_final: null
            });
        }
        // Clear any date range error when switching between edit/new or loading initial data
        setDateRangeError('');
        setErro(''); // Also clear general error
    }, [assinatura]);

    // Validate date range whenever data_inicial or data_final changes
    useEffect(() => {
        if (formData.frequencia === 'PERSONALIZADO') {
             if (formData.data_inicial && formData.data_final) {
                if (formData.data_inicial > formData.data_final) {
                    setDateRangeError('A Data Final não pode ser anterior à Data Inicial.');
                } else {
                    setDateRangeError('');
                }
            } else if (formData.data_inicial || formData.data_final) {
                 // If one date is selected but not the other in personalized mode
                 setDateRangeError('Selecione ambas as datas inicial e final para frequência personalizada.');
            } else {
                 setDateRangeError(''); // Clear error if personalized but no dates selected
            }
        } else {
             setDateRangeError(''); // Clear error if not personalized
        }
    }, [formData.data_inicial, formData.data_final, formData.frequencia]);


    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleDateChange = (date, name) => {
        setFormData(prev => ({
            ...prev, 
            [name]: date
        }));
        // Validation logic is now in the useEffect above
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErro(''); // Clear general error at start of submission
        setDateRangeError(''); // Clear date range error at start of submission
        setIsLoading(true);

        // --- Client-side Validation ---
        let isValid = true;
        let generalErrorMessage = '';

        // Required fields check (basic)
        if (!formData.nome_assinatura || !formData.valor || !formData.vencimento) {
            generalErrorMessage = 'Por favor, preencha todos os campos obrigatórios.';
            isValid = false;
        }

        // Specific validation for PERSONALIZADO frequency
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
             // Scroll to the top of the form
             if (formRef.current) {
                 formRef.current.scrollTo({
                     top: 0,
                     behavior: 'smooth'
                 });
             }
             return; // Prevent submission if validation fails
         }
        // --- End Client-side Validation ---


        const dataToSend = {
            ...formData,
            // Ensure dates are converted to ISO strings only if they are valid Date objects
            valor: parseFloat(formData.valor), // Ensure valor is a number
            dependentes: parseInt(formData.dependentes, 10), // Ensure dependentes is an integer
            vencimento: formData.vencimento instanceof Date && !isNaN(formData.vencimento) ? formData.vencimento.toISOString().split('T')[0] : '',
            data_inicial: formData.data_inicial instanceof Date && !isNaN(formData.data_inicial) ? formData.data_inicial.toISOString().split('T')[0] : '',
            data_final: formData.data_final instanceof Date && !isNaN(formData.data_final) ? formData.data_final.toISOString().split('T')[0] : ''
        };

        try {
            if (assinatura) {
                await atualizarAssinatura(assinatura.id_assinatura, dataToSend);
            } else {
                await criarAssinatura(dataToSend);
            }
            if (!assinatura) {
                // Reset form only if successfully creating a new one
                setFormData({
                    nome_assinatura: '',
                    valor: '',
                    vencimento: null,
                    metodo_pagamento: 'CARTAO',
                    frequencia: 'MENSAL',
                    tipo: 'ENTRETENIMENTO',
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
             // Scroll to the top of the form on API error as well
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
                    type="number"
                    name="valor"
                    value={formData.valor}
                    onChange={handleChange}
                    className="form-input"
                    step="0.01"
                    min="0"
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
                    <option value="DEBITO">Débito Automático</option>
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
                    <option value="TRIMESTRAL">Trimestral</option>
                    <option value="SEMESTRAL">Semestral</option>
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
                    <option value="ENTRETENIMENTO">Entretenimento</option>
                    <option value="PRODUTIVIDADE">Produtividade</option>
                    <option value="EDUCACAO">Educação</option>
                    <option value="SAUDE">Saúde</option>
                    <option value="OUTROS">Outros</option>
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
