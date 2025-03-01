# **server_saveup**  

### 🔗 Fluxo geral (como tudo se conecta)  
Usuário acessa o frontend (React).  
Faz login ou cria conta (Registro).  
Cadastra novas assinaturas pelo AssinaturaForm.  
Assinaturas são enviadas ao backend via POST /assinaturas.  
Backend salva no MySQL usando assinaturaModel.  
Na tela Home, o frontend busca lista de assinaturas e o total gasto.  
Chamadas GET para /assinaturas e /relatorios.  
Dados são exibidos no Dashboard.  

## Descrição detalhada  
### 📂 Pasta raiz: gestor-assinaturas  
Pasta principal que contém backend e frontend, separando as responsabilidades do projeto.  
  
## 📂 backend (Servidor - Node.js com Express)  
### 📂 controllers  
Armazena a lógica das operações (criar, listar, etc.), ou seja, o que cada endpoint faz. É aqui que chamamos os models e tratamos a resposta HTTP.
  
usuarioController.js: Cria e lista usuários.  
assinaturaController.js: Cria e lista assinaturas.  
notificacaoController.js: Cria e lista notificações.  
relatorioController.js: Calcula o total gasto de um usuário.  
  
### 📂 models  
Define a camada de acesso ao banco de dados. Cada arquivo representa uma tabela, com funções de INSERT, SELECT, etc. 
  
usuarioModel.js: Interage com a tabela usuario.  
assinaturaModel.js: Interage com a tabela assinatura.  
notificacaoModel.js: Interage com a tabela notificacao.  
relatorioModel.js: Consulta agregada de gastos com assinaturas.  
  
### 📂 routes  
Define os endpoints da API. Cada arquivo agrupa as rotas relacionadas a uma funcionalidade (usuários, assinaturas, notificações e relatórios).  
  
usuarioRoutes.js: Define /usuarios com rotas POST e GET.  
assinaturaRoutes.js: Define /assinaturas com rotas POST e GET.  
notificacaoRoutes.js: Define /notificacoes com rotas POST e GET.  
relatorioRoutes.js: Define /relatorios com rota GET.  
  
### 📄 app.js (orquestrador principal)  
Inicializa o Express.  
  
Aplica CORS para permitir requisições do frontend.  
Configura as rotas importando os arquivos de routes.  
Sobe o servidor na porta 3000.  
  
### 📄 db.js (conexão com o banco)  
Cria a conexão com o MySQL (host, user, senha e database).  
  
Exporta essa conexão para ser usada nos models.  
### 📄 config.js (opcional, se quiser separar configurações)  
Pode armazenar informações como porta, URL do banco, etc.  
Útil para separar configurações em dev, homologação e produção.  
  
## 📂 frontend (Cliente - React)  
### 📂 components  
Componentes reutilizáveis e pequenos blocos de interface.  
  
AssinaturaForm.jsx: Formulário para cadastrar nova assinatura.  
AssinaturasList.jsx (pode ser criado depois): Lista simples de assinaturas.  
Dashboard.jsx (pode crescer): Painel principal com gráficos e resumos.  
Notificacoes.jsx (opcional): Lista de notificações futuras.  
  
### 📂 pages  
Telas principais do sistema, cada uma é uma página completa.  
  
Login.jsx: Tela inicial com formulário de login.  
Registro.jsx: Tela de criação de conta.  
Home.jsx: Tela principal após login, mostrando Dashboard, assinaturas e gastos.  
Relatorios.jsx (opcional): Tela focada apenas nos gráficos e relatórios.  
  
### 📂 assets  
Armazena imagens, ícones e arquivos CSS.  
  
logo.png: Logomarca do sistema (pode adicionar depois).  
styles.css: Estilo geral do frontend.  
  
### 📄 App.jsx  
Configura o React Router.  
  
Define as rotas e quais páginas serão renderizadas em cada URL.  
  
## 📄 index.jsx  
Ponto de entrada do React.  
Renderiza o App.jsx dentro da div#root.  
  
## 📄 api.js (opcional)  
Pode centralizar todas as chamadas de API (fetch) para facilitar manutenção.  
