# Projeto CRUD de Mensagens (Teste Técnico)

Este projeto implementa um sistema CRUD (Create, Read, Update, Delete) simples para "mensagens", utilizando React para o frontend, n8n para a API e workflows assíncronos, RabbitMQ como message broker, e Supabase (Postgres) como banco de dados.

## Tech Stack

* **Frontend:** React, TypeScript, Vite, TanStack Query (React Query), React Hook Form, Zod, React Router DOM, Axios
* **Backend/API:** n8n (Cloud)
* **Banco de Dados:** Supabase (PostgreSQL)
* **Message Broker:** RabbitMQ (Docker)
* **Tunneling (Opcional):** ngrok (se RabbitMQ for local e n8n for Cloud)

## Pré-requisitos

Antes de começar, certifique-se de ter instalado:

* Node.js (versão 22.20.0 ou superior) e npm
* Docker e Docker Compose (para rodar o RabbitMQ localmente)
* Git
* (Opcional) ngrok (se aplicável)
* (Opcional) Insomnia (para testar a API diretamente)

## Configuração e Instalação

Siga estes passos para configurar e rodar o projeto localmente:

### 1. Supabase

1.  Crie um novo projeto no [Supabase](https://supabase.com/).
2.  No painel do seu projeto, vá para **Settings** -> **Database**.
3.  Copie as informações de conexão: **Host**, **Port** (geralmente 5432), **Database name** (geralmente `postgres`), **User** (`postgres`) e a **Password** que você definiu. Guarde-as para a configuração do n8n.
4.  Ainda em **Settings**, vá para **API**. Copie sua **Project API Key** (`anon` key) e a **`service_role` secret**. Guarde a `service_role` key para os workers do n8n (para testes).
5.  Execute o script SQL encontrado em `/db/schema.sql` (você precisará criar este arquivo) no **SQL Editor** do Supabase para criar a tabela `messages` e o trigger `set_updated_at`.

### 2. RabbitMQ (Usando Docker)

1.  Certifique-se de que o Docker esteja rodando.
2.  Crie um arquivo `docker-compose.yml` na raiz do projeto (ou em uma pasta separada) com o seguinte conteúdo:

    ```yaml
    version: '3.8'
    services:
      rabbitmq:
        image: rabbitmq:3.11-management # Use a versão com interface de gerenciamento
        container_name: rabbitmq_local
        ports:
          - "5672:5672"   # Porta do AMQP (para n8n)
          - "15672:15672" # Porta da interface web de gerenciamento
        environment:
          # Use usuários/senhas mais seguros em um ambiente real
          RABBITMQ_DEFAULT_USER: user
          RABBITMQ_DEFAULT_PASS: password
    ```
3.  No terminal, na pasta onde está o `docker-compose.yml`, execute: `docker-compose up -d`.
4.  Acesse `http://localhost:15672` no navegador para ver a interface de gerenciamento (login: `guest` / `guest`). Você precisará criar as filas (`Crud_Post`, `Crud_Put`, `Crud_Delete`) manualmente aqui, se seus fluxos n8n não as criarem automaticamente.

### 3. ngrok (Opcional, se RabbitMQ for local e n8n for Cloud)

1.  Se você está rodando o RabbitMQ localmente e usando o n8n.cloud, você precisa expor a porta do RabbitMQ para a internet.
2.  Instale o ngrok (`https://ngrok.com/`).
3.  Execute no terminal: `ngrok tcp 5672`
4.  O ngrok fornecerá uma URL TCP e uma porta (ex: `0.tcp.sa.ngrok.io:12345`). Copie o **Host** (`0.tcp.sa.ngrok.io`) e a **Porta** (`12345`) para usar nas credenciais do RabbitMQ no n8n.

### 4. n8n

1.  **Importe os Fluxos:** Na sua instância n8n, vá em "Workflows" ->     "Import" -> "From File".
    * Importe **CADA UM** dos arquivos `.json` localizados na pasta `/n8n` **individualmente**.
2.  **Configure as Credenciais:**
    * **Postgres:** Vá em "Credentials" -> "Add credential", selecione "Postgres". Preencha com os dados do **Supabase** (Host, Port, DB Name, User, Password) e ative o SSL.
    * **RabbitMQ:** Vá em "Credentials" -> "Add credential", selecione "RabbitMQ". Preencha com os dados de conexão:
        * **Host:** Use a URL do ngrok (ex: `0.tcp.sa.ngrok.io`) ou o host do seu RabbitMQ se não for local.
        * **Port:** Use a porta do ngrok (ex: `12345`) ou a porta padrão (`5672`).
        * **User/Password:** (ex: `guest` / `guest` / caso seja local).
3.  **Vincule as Credenciais aos Nós:** Abra cada fluxo importado e, nos nós Postgres e RabbitMQ (Trigger e Send), selecione as credenciais que você acabou de criar.
4.  **Verifique o Segredo JWT:** Certifique-se de que o segredo usado no nó Function do fluxo `/api/auth/login` (para *criar* o token) seja **exatamente o mesmo** usado nos nós Function dos outros fluxos (para *validar* o token).
5.  **ATIVE TODOS OS FLUXOS:** Certifique-se de que todos os workflows (Login, GETs, POST, PUT, DELETE e os Workers) estejam com o botão "Active" ligado (verde).

### 5. Frontend (React)

1.  Clone este repositório: `git clone https://github.com/marleytw/Teste-Tecnico-crud-n8n-react.git`
2.  Entre na pasta do frontend: `cd Projeto_Crud_React_n8n/Crud_React_N8n`
3.  Instale as dependências: `npm install`
4.  **Configuração do Proxy:** O arquivo `vite.config.ts` já está configurado para usar um proxy de desenvolvimento, redirecionando as chamadas `/api/*` para a URL do seu n8n (`https://<seu-subdominio>.app.n8n.cloud/webhook`). Verifique se a URL do `target` no proxy está correta.
5.  Inicie o servidor de desenvolvimento: `npm run dev`
6.  A aplicação estará disponível em `http://localhost:5173`.


## Executando a Aplicação

1.  Inicie o container do RabbitMQ: `docker-compose up -d` (se ainda não estiver rodando).
2.  Inicie o túnel do ngrok: `ngrok tcp 5672` (se necessário).
3.  Verifique se todos os fluxos no n8n estão **ATIVOS**.
4.  Inicie o servidor de desenvolvimento do frontend: `npm run dev`.
5.  Acesse `http://localhost:5173` no seu navegador.

## ⚠️ Important Security Note: JWT Secret

Os arquivos de fluxo de trabalho n8n exportados (`/n8n/*.json`) contêm o **segredo JWT hardcoded** ( `'seu-segredo-super-secreto'`) dentro dos nós Function.

Isso foi necessário como um **workaround** devido a um problema encontrado no n8n Cloud v1.115.3, onde a variável `$credentials` não estava disponível para buscar o segredo de forma segura.

**NÃO FAÇA COMMIT DE SEGREDOS REAIS EM REPOSITÓRIOS GIT.**

Para este teste:
1.  O segredo está visível nos arquivos exportados.
2.  Você precisará editar manually os nós Function na sua instância n8n para inserir o mesmo segredo (ou um de sua escolha como um jwt_gerado em sites da internet), conforme as instruções de setup.
3.  Se você alterar o segredo, lembre-se de atualizá-lo em **todos** os nós Function relevantes (geração e validação).

Em um cenário de produção, o segredo JWT *deve* ser gerenciado de forma segura (idealmente via Credentials do n8n, se funcionar, ou variáveis de ambiente se auto-hospedado).

## Testando a API

Você pode usar a coleção fornecida para Insomnia/Postman (`/postman_collection.json`) - Lembre-se de configurar as variáveis de ambiente na sua ferramenta (como a URL base e o token de autenticação após fazer login).

## Rodando os Testes do Frontend

Para executar os testes unitários e de integração do frontend, use o comando:

```bash
npm test