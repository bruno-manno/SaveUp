-- 1) Criar o banco de dados (se ainda não existir) e selecioná-lo
CREATE DATABASE IF NOT EXISTS `database_saveup` 
  DEFAULT CHARACTER SET = utf8mb4 
  DEFAULT COLLATE = utf8mb4_unicode_ci;
USE `database_saveup`;

-- 2) Criar `usuario` primeiro, já que muitas outras tabelas o referenciam
CREATE TABLE `usuario` (
  `id_usuario` INT AUTO_INCREMENT PRIMARY KEY,
  `nome` VARCHAR(255),
  `email` VARCHAR(255),
  `senha_hash` VARCHAR(255),
  `config_notificacoes` TINYINT(1),
  `premium` TINYINT(1),
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `receber_notificacoes` TINYINT(1),
  `dias_antecedencia_notificacao` INT,
  `receber_notificacoes_email` TINYINT DEFAULT 1,
  `tema` VARCHAR(50) DEFAULT 'claro'
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

-- 3) Criar `assinatura`
CREATE TABLE `assinatura` (
  `id_assinatura` INT AUTO_INCREMENT PRIMARY KEY,
  `id_usuario` INT,
  `nome_assinatura` VARCHAR(255),
  `valor` DECIMAL(10,2),
  `vencimento` DATE,
  `metodo_pagamento` ENUM('CARTAO','PIX','BOLETO','TRANSFERENCIA'),
  `frequencia` ENUM('MENSAL','ANUAL','SEMANAL','PERSONALIZADO'),
  `tipo` ENUM('PESSOAL','FAMILIAR','EMPRESARIAL'),
  `dependentes` INT,
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `data_inicial` DATE,
  `data_final` DATE,
  `is_trial` TINYINT(1) DEFAULT 0,
  INDEX (`id_usuario`),
  CONSTRAINT `fk_assinatura_usuario`
    FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`)
      ON DELETE CASCADE
      ON UPDATE CASCADE
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

-- 4) Criar `configuracao`
CREATE TABLE `configuracao` (
  `chave` VARCHAR(50) PRIMARY KEY,
  `valor` VARCHAR(255)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

-- 5) Criar `log_assinatura`
CREATE TABLE `log_assinatura` (
  `id_log` INT AUTO_INCREMENT PRIMARY KEY,
  `id_assinatura` INT,
  `acao` VARCHAR(50),
  `data_log` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `detalhes` TEXT,
  INDEX (`id_assinatura`),
  CONSTRAINT `fk_logassinatura_assinatura`
    FOREIGN KEY (`id_assinatura`) REFERENCES `assinatura`(`id_assinatura`)
      ON DELETE CASCADE
      ON UPDATE CASCADE
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

-- 6) Criar `notificacao`
CREATE TABLE `notificacao` (
  `id_notificacao` INT AUTO_INCREMENT PRIMARY KEY,
  `id_usuario` INT,
  `tipo_notificacao` ENUM('VENCIMENTO','CANCELAMENTO','OUTRO'),
  `metodo_envio` ENUM('EMAIL','PUSH','SMS'),
  `frequencia` ENUM('DIARIO','SEMANAL','MENSAL'),
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX (`id_usuario`),
  CONSTRAINT `fk_notificacao_usuario`
    FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`)
      ON DELETE CASCADE
      ON UPDATE CASCADE
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

-- 7) Criar `gastos_anuais`
CREATE TABLE `gastos_anuais` (
  `id_gasto` INT AUTO_INCREMENT PRIMARY KEY,
  `id_usuario` INT,
  `ano` INT,
  `valor_total` DECIMAL(10,2) DEFAULT 0,
  `ultima_atualizacao` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX (`id_usuario`),
  UNIQUE KEY `unique_usuario_ano` (`id_usuario`, `ano`),
  CONSTRAINT `fk_gastosanuais_usuario`
    FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`)
      ON DELETE CASCADE
      ON UPDATE CASCADE
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

-- 8) Criar `sugestao_ia`
CREATE TABLE `sugestao_ia` (
  `id_sugestao` INT AUTO_INCREMENT PRIMARY KEY,
  `id_usuario` INT,
  `titulo` VARCHAR(255),
  `descricao` TEXT,
  `economia_potencial` DECIMAL(10,2),
  `acao_recomendada` TEXT,
  `fonte` VARCHAR(50),
  `status` VARCHAR(50) DEFAULT 'PENDENTE',
  `data_implementacao` DATE,
  `criada_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX (`id_usuario`),
  CONSTRAINT `fk_sugestaoia_usuario`
    FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`)
      ON DELETE CASCADE
      ON UPDATE CASCADE
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

-- 9) Criar `periodo_prova`
CREATE TABLE `periodo_prova` (
  `id_periodo_prova`  INT AUTO_INCREMENT PRIMARY KEY,
  `id_usuario`        INT,
  `nome_prova`        VARCHAR(255),
  `valor`             DECIMAL(10,2),
  `vencimento_prova`  DATE,
  `criado_em`         TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  INDEX (`id_usuario`),
  CONSTRAINT `fk_periodoprova_usuario`
    FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`)
      ON DELETE CASCADE
      ON UPDATE CASCADE
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

-- 10) Criar `relatorio_financeiro`
CREATE TABLE `relatorio_financeiro` (
  `id_relatorio`   INT AUTO_INCREMENT PRIMARY KEY,
  `id_usuario`     INT,
  `mes`            INT,
  `ano`            INT,
  `gastos_totais`  DECIMAL(10,2),
  `gastos_por_tipo` JSON,
  `sugestoes`      TEXT,
  `criado_em`      TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  INDEX (`id_usuario`),
  CONSTRAINT `fk_relatorio_usuario`
    FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`)
      ON DELETE CASCADE
      ON UPDATE CASCADE
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

-- 11) Por fim, criar `api_conector`
CREATE TABLE `api_conector` (
  `id_api`               INT AUTO_INCREMENT PRIMARY KEY,
  `api_base_url`         VARCHAR(255),
  `api_key`              VARCHAR(255),
  `id_usuario`           INT,
  `timeout`              INT,
  `status`               VARCHAR(50),
  `ultima_sincronizacao` TIMESTAMP,
  `criado_em`            TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX (`id_usuario`),
  CONSTRAINT `fk_apiconector_usuario`
    FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`)
      ON DELETE CASCADE
      ON UPDATE CASCADE
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;
