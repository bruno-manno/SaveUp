-- Criação do banco de dados
CREATE DATABASE IF NOT EXISTS database_saveup
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE database_saveup;

-- Tabela de usuários
CREATE TABLE IF NOT EXISTS usuario (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    config_notificacoes BOOLEAN NOT NULL DEFAULT FALSE,
    premium BOOLEAN NOT NULL DEFAULT FALSE,
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    ultimo_login DATETIME,
    status ENUM('ativo', 'inativo', 'bloqueado') DEFAULT 'ativo',
    INDEX idx_usuario_email (email),
    INDEX idx_usuario_status (status)
) COMMENT 'Tabela de usuários do sistema';

-- Tabela de configurações de notificação do usuário
CREATE TABLE IF NOT EXISTS configuracao_notificacao (
    id INT PRIMARY KEY AUTO_INCREMENT,
    id_usuario INT NOT NULL,
    receber_notificacoes BOOLEAN DEFAULT TRUE,
    dias_antecedencia_notificacao INT DEFAULT 7,
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuario(id) ON DELETE CASCADE,
    INDEX idx_config_notificacao_usuario (id_usuario)
) COMMENT 'Configurações de notificação por usuário';

-- Tabela de assinaturas
CREATE TABLE IF NOT EXISTS assinatura (
    id INT PRIMARY KEY AUTO_INCREMENT,
    id_usuario INT NOT NULL,
    nome VARCHAR(255) NOT NULL,
    descricao TEXT,
    valor DECIMAL(10,2) NOT NULL,
    vencimento DATE NOT NULL,
    metodo_pagamento ENUM('CARTAO', 'PIX', 'BOLETO', 'TRANSFERENCIA') NOT NULL,
    frequencia ENUM('MENSAL', 'ANUAL', 'SEMANAL', 'PERSONALIZADO') NOT NULL,
    tipo ENUM('PESSOAL', 'FAMILIAR') DEFAULT 'PESSOAL',
    dependentes INT DEFAULT 0,
    data_inicial DATE NULL,
    data_final DATE NULL,
    categoria VARCHAR(50),
    status ENUM('ativo', 'cancelado', 'suspenso') DEFAULT 'ativo',
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuario(id) ON DELETE CASCADE,
    INDEX idx_assinatura_usuario (id_usuario),
    INDEX idx_assinatura_status (status),
    INDEX idx_assinatura_vencimento (vencimento)
) COMMENT 'Tabela de assinaturas dos usuários';

-- Tabela de notificações
CREATE TABLE IF NOT EXISTS notificacao (
    id INT PRIMARY KEY AUTO_INCREMENT,
    id_usuario INT NOT NULL,
    tipo_notificacao ENUM('VENCIMENTO', 'CANCELAMENTO', 'OUTRO') NOT NULL,
    metodo_envio ENUM('EMAIL', 'PUSH', 'SMS') NOT NULL,
    frequencia ENUM('DIARIO', 'SEMANAL', 'MENSAL') NOT NULL,
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuario(id) ON DELETE CASCADE,
    INDEX idx_notificacao_usuario (id_usuario)
) COMMENT 'Configurações de notificação por usuário';

-- Tabela de períodos de prova
CREATE TABLE IF NOT EXISTS periodo_prova (
    id INT PRIMARY KEY AUTO_INCREMENT,
    id_usuario INT NOT NULL,
    nome_prova VARCHAR(255) NOT NULL,
    valor DECIMAL(10,2),
    vencimento_prova DATE NOT NULL,
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuario(id) ON DELETE CASCADE,
    INDEX idx_periodo_prova_usuario (id_usuario)
) COMMENT 'Períodos de prova gratuita de assinaturas';

-- Tabela de relatórios financeiros
CREATE TABLE IF NOT EXISTS relatorio_financeiro (
    id INT PRIMARY KEY AUTO_INCREMENT,
    id_usuario INT NOT NULL,
    mes INT NOT NULL,
    ano INT NOT NULL,
    gastos_totais DECIMAL(10,2) NOT NULL,
    gastos_por_tipo JSON DEFAULT NULL,
    sugestoes TEXT DEFAULT NULL,
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuario(id) ON DELETE CASCADE,
    INDEX idx_relatorio_usuario (id_usuario),
    INDEX idx_relatorio_periodo (mes, ano)
) COMMENT 'Relatórios financeiros mensais';

-- Tabela de integração com APIs
CREATE TABLE IF NOT EXISTS api_conector (
    id INT PRIMARY KEY AUTO_INCREMENT,
    api_base_url VARCHAR(255) NOT NULL,
    api_key VARCHAR(255) NOT NULL,
    id_usuario INT NOT NULL,
    timeout INT NOT NULL DEFAULT 30,
    status VARCHAR(50) DEFAULT 'ATIVO',
    ultima_sincronizacao DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuario(id) ON DELETE CASCADE,
    INDEX idx_api_usuario (id_usuario),
    INDEX idx_api_status (status)
) COMMENT 'Configurações de integração com APIs externas';

-- Tabela de logs de assinaturas
CREATE TABLE IF NOT EXISTS log_assinatura (
    id INT PRIMARY KEY AUTO_INCREMENT,
    id_assinatura INT NOT NULL,
    id_usuario INT NOT NULL,
    tipo_acao ENUM('criacao', 'atualizacao', 'cancelamento', 'reativacao') NOT NULL,
    dados_anteriores JSON,
    dados_novos JSON,
    data_acao DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_assinatura) REFERENCES assinatura(id) ON DELETE CASCADE,
    FOREIGN KEY (id_usuario) REFERENCES usuario(id) ON DELETE CASCADE,
    INDEX idx_log_assinatura_assinatura (id_assinatura),
    INDEX idx_log_assinatura_usuario (id_usuario),
    INDEX idx_log_assinatura_data (data_acao)
) COMMENT 'Log de alterações nas assinaturas';

-- Tabela de sugestões de IA
CREATE TABLE IF NOT EXISTS sugestao_ia (
    id INT PRIMARY KEY AUTO_INCREMENT,
    id_usuario INT NOT NULL,
    titulo VARCHAR(200) NOT NULL,
    descricao TEXT NOT NULL,
    economia_potencial DECIMAL(10,2),
    acao_recomendada TEXT,
    fonte VARCHAR(50) DEFAULT 'manual' COMMENT 'Fonte da sugestão (manual, ai, etc)',
    data_geracao DATETIME DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) DEFAULT 'ativo',
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuario(id) ON DELETE CASCADE,
    INDEX idx_sugestao_ia_usuario (id_usuario),
    INDEX idx_sugestao_ia_fonte (fonte),
    INDEX idx_sugestao_ia_data_geracao (data_geracao),
    INDEX idx_sugestao_ia_status (status)
) COMMENT 'Tabela de sugestões de economia geradas por IA ou manualmente';

-- Tabela de tokens de autenticação
CREATE TABLE IF NOT EXISTS token_autenticacao (
    id INT PRIMARY KEY AUTO_INCREMENT,
    id_usuario INT NOT NULL,
    access_token VARCHAR(255) NOT NULL,
    refresh_token VARCHAR(255) NOT NULL,
    data_expiracao DATETIME NOT NULL,
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuario(id) ON DELETE CASCADE,
    INDEX idx_token_usuario (id_usuario),
    INDEX idx_token_expiracao (data_expiracao)
) COMMENT 'Tabela de tokens de autenticação';

-- Tabela de configurações do sistema
CREATE TABLE IF NOT EXISTS configuracao_sistema (
    chave VARCHAR(255) PRIMARY KEY,
    valor TEXT NOT NULL,
    descricao TEXT,
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_config_chave (chave)
) COMMENT 'Configurações globais do sistema';

-- Inserir algumas configurações padrão do sistema
INSERT INTO configuracao_sistema (chave, valor, descricao) VALUES
('ENABLE_AI_SUGGESTIONS', 'false', 'Habilita/desabilita sugestões geradas por IA'),
('DIAS_NOTIFICACAO_PADRAO', '7', 'Número padrão de dias para notificação de vencimento'),
('VERSION', '1.0.0', 'Versão atual do sistema')
ON DUPLICATE KEY UPDATE
    valor = VALUES(valor),
    descricao = VALUES(descricao); 