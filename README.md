# SaveUp - Gerenciador de Assinaturas

SaveUp é uma aplicação web profissional para gerenciar suas assinaturas e gastos recorrentes, ajudando você a manter o controle das suas finanças.

## 🚀 Funcionalidades Atuais

### Autenticação
- Login com email e senha
- Login com Google (OAuth2)
- Registro de novos usuários
- Recuperação de senha
- Proteção de rotas autenticadas

### Gerenciamento de Assinaturas
- Cadastro de novas assinaturas
- Edição de assinaturas existentes
- Exclusão de assinaturas
- Visualização detalhada de cada assinatura
- Categorização de assinaturas
- Notificações de vencimento

### Dashboard
- Visão geral dos gastos mensais
- Gráficos de gastos por categoria
- Histórico de pagamentos
- Previsão de gastos futuros
- Resumo financeiro

### Relatórios
- Relatórios detalhados de gastos
- Exportação de dados
- Análise de tendências
- Comparativo mensal

### Configurações
- Perfil do usuário
- Preferências de notificação
- Configurações de conta
- Gerenciamento de sessões

## 🎯 Funcionalidades Opcionais

### Teste
- Login de teste disponível para demonstração
- Dados fictícios para visualização
- Ambiente de demonstração

### Notificações
- Notificações por email
- Alertas de vencimento
- Lembretes personalizados
- Notificações push (em desenvolvimento)

## 🔮 Próximas Funcionalidades

### Inteligência Artificial
- Sugestões personalizadas de economia
- Análise de padrões de gastos
- Recomendações de cancelamento
- Previsão de gastos futuros

### Internacionalização
- Suporte a múltiplos idiomas
- Localização de moedas
- Formatos de data regionais
- Tradução automática

### Tema Escuro
- Modo escuro
- Temas personalizáveis
- Cores adaptativas
- Preferências de contraste

### Mobile
- Aplicativo mobile nativo
- Notificações push
- Sincronização offline
- Biometria

### Integrações
- Importação de extratos bancários
- Sincronização com apps de finanças
- Exportação para planilhas
- API pública

## 🛠️ Tecnologias Utilizadas

### Backend
- Node.js
- Express.js
- MySQL
- JWT para autenticação
- CORS para segurança

### Frontend
- React.js
- React Router
- CSS Modules
- Google OAuth
- Axios para requisições

## 📦 Estrutura do Projeto

### 📂 backend (Servidor - Node.js)
#### 📄 server.js
Aplica CORS para permitir requisições do frontend.  
Configura as rotas importando os arquivos de routes.  
Sobe o servidor na porta 3001.  

#### 📄 db.js (conexão com o banco)
Cria a conexão com o MySQL (host, usuário, senha e banco de dados).  
Exporta essa conexão para ser usada nos models.  

#### 📄 config.js (futuro)
Pode armazenar informações como porta, URL do banco, etc.  
Útil para separar configurações em desenvolvimento, homologação e produção.  

### 📂 frontend (Cliente - React)
#### 📂 components
Componentes reutilizáveis e pequenos blocos de interface.  

- AssinaturaForm.jsx: Formulário para cadastrar nova assinatura
- AssinaturasList.jsx: Lista de assinaturas com filtros e ordenação
- Dashboard.jsx: Painel principal com gráficos e resumos
- Notificacoes.jsx: Lista de notificações e alertas
- Navigation.jsx: Menu de navegação principal
- Layout.jsx: Estrutura base da aplicação

#### 📂 pages
Telas principais do sistema, cada uma é uma página completa.  

- Login.jsx: Tela inicial com formulário de login
- Registro.jsx: Tela de criação de conta
- Home.jsx: Tela principal após login, mostrando Dashboard, assinaturas e gastos
- Relatorios.jsx: Tela focada nos gráficos e relatórios
- Notificacoes.jsx: Gerenciamento de notificações
- Configuracoes.jsx: Configurações do usuário e sistema

#### 📂 assets
Armazena imagens, ícones e arquivos CSS.  

- logo.png: Logomarca do sistema
- styles/: Diretório com arquivos CSS organizados
  - global.css: Estilos globais
  - layout.css: Estilos de layout
  - components/: Estilos específicos de componentes
  - pages/: Estilos específicos de páginas

#### 📄 App.jsx
Configura o React Router.  
Define as rotas e quais páginas serão renderizadas em cada URL.  

#### 📄 index.jsx
Ponto de entrada do React.  
Renderiza o App.jsx dentro da div#root.  

#### 📄 api.js
Centraliza todas as chamadas de API (fetch) para facilitar manutenção.

## 🚀 Como Executar

1. Clone o repositório
2. Instale as dependências:
   ```bash
   # Backend
   cd backend
   npm install

   # Frontend
   cd frontend
   npm install
   ```
3. Configure as variáveis de ambiente:
   - Crie um arquivo `.env` no backend
   - Crie um arquivo `.env` no frontend
4. Inicie os servidores:
   ```bash
   # Backend
   cd backend
   npm start

   # Frontend
   cd frontend
   npm start
   ```

## 📝 Licença

Este software é proprietário e confidencial. Todos os direitos reservados. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 🔒 Segurança e Privacidade

- Dados criptografados em trânsito e em repouso
- Conformidade com LGPD
- Política de privacidade detalhada
- Termos de uso claros

## 🤝 Parcerias e Integrações

Estamos abertos a parcerias com:
- Provedores de serviços financeiros
- Empresas de software
- Consultores financeiros
- Revendedores

Para discutir oportunidades de parceria, entre em contato através de [brunommanno@gmail.com].
