# 🔐 Sistema de Controle de Acesso (RBAC) com Google Auth

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Google Identity](https://img.shields.io/badge/Google_Auth-4285F4?style=for-the-badge&logo=google&logoColor=white)

Projeto desenvolvido para a disciplina de Segurança da Informação do curso de Engenharia de Software. O objetivo principal é demonstrar a implementação prática e segura do padrão **RBAC (Role-Based Access Control)** em uma arquitetura Cliente-Servidor.

## 🎯 Visão Geral

Este sistema não confia no Frontend para o controle de acesso. A autenticação é realizada via **Google Identity Services**, e o token gerado é enviado para um servidor Node.js. O servidor valida a autenticidade do token diretamente com as APIs do Google, verifica o papel (Role) do usuário em uma base de dados local e emite uma sessão segura baseada em Cookies HTTP-Only.

### 🛡️ Mecanismos de Segurança Implementados

Para garantir a integridade do sistema, as seguintes camadas de segurança foram aplicadas:

1. **Validação Server-Side:** O token JWT retornado pelo Google não é confiado cegamente. O backend o intercepta e verifica sua validade usando a biblioteca oficial `google-auth-library`.
2. **Cookies HTTP-Only:** O token de sessão (JWT interno) gerado pelo sistema não fica exposto no `localStorage`. Ele é armazenado em um cookie `httpOnly`, o que mitiga ataques de **XSS (Cross-Site Scripting)**, impedindo que scripts maliciosos no navegador roubem a sessão.
3. **Proteção de Rotas Backend:** As páginas HTML restritas (`/admin` e `/usuario`) não são estáticas públicas. O Express atua como um Guardião (Middleware): ele lê o cookie, descriptografa o JWT, avalia o papel do usuário (RBAC) e só então decide se serve o HTML ou se redireciona para a tela de **Acesso Negado**.
4. **Sem Dependências Excessivas no Frontend:** Uso de Vanilla JS para reduzir a superfície de ataque (*Supply Chain Attacks*) e manter o controle total sobre o fluxo de dados.

## 🛠️ Tecnologias Utilizadas

* **Frontend:** Vanilla JavaScript, HTML5, CSS3.
* **Backend:** Node.js, Express.
* **Autenticação e Sessão:** Google Identity Services, `jsonwebtoken` (JWT), `cookie-parser`.
* **Banco de Dados (Simulado):** Estrutura JSON local (`usuarios.json`) mapeando e-mails e papéis.

## 🚀 Como Executar Localmente

### Pré-requisitos
* Node.js (versão LTS recomendada)
* Credenciais de API do Google Cloud Console (Client ID)

### Passo a Passo

1. Clone este repositório:
   ```bash
   git clone [https://github.com/SeuUsuario/trabalho-seguranca-rbac.git](https://github.com/SeuUsuario/trabalho-seguranca-rbac.git)

2. Acesse a pasta do projeto e instale as dependências:

    Bash
    cd trabalho-seguranca-rbac
    npm install

3. Configure o Client ID do Google:

  - No arquivo server.js, substitua o valor da constante CLIENT_ID pelo seu ID gerado no Google Cloud.

  - No arquivo public/app.js, faça a mesma substituição na constante CLIENT_ID_GOOGLE.

4. Inicie o servidor:

    Bash
    node server.js

5. Acesse o sistema no navegador:

    Abra -> http://localhost:3000/login.html
