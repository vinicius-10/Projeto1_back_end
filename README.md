# Projeto 2 — Microblog

Aplicação web de **microblog** desenvolvida para a disciplina de **Programação Web Backend** (UTFPR) com **Node.js**, **Express.js** e **MongoDB**. Usuários se cadastram, fazem login, publicam postagens, buscam publicações e comentam nas postagens uns dos outros.

Este projeto é a continuação do Projeto 1 (mesma temática e entidades), agora com rotas Express, organização MVC, login com sessões, rotas protegidas e senhas armazenadas com hash.

## Integrante

- Vinícius Souza Dias — [@vinicius-10](https://github.com/vinicius-10)

## Funcionalidades

- Cadastro de usuário (nome, e-mail, senha e confirmação), com a senha armazenada como hash.
- Login e logout com sessão (`express-session`).
- Consulta, atualização e exclusão da própria conta. Excluir a conta remove também as postagens e os comentários do usuário.
- Criação de postagens pelo usuário logado.
- Listagem de postagens com busca por título ou conteúdo.
- Visualização de uma postagem com seus comentários.
- Atualização e exclusão de postagens, permitidas apenas ao autor. Excluir uma postagem remove os comentários dela.
- Criação de comentários pelo usuário logado; atualização e exclusão permitidas apenas ao autor do comentário.
- Validação de todos os dados recebidos, com mensagens de erro claras.
- Registro de validações e de erros em arquivos de log.

A aplicação tem **páginas** (templates Handlebars) para usar pelo navegador e uma **API JSON**, usada pelas próprias páginas e que também pode ser testada diretamente com curl, Postman, Insomnia ou Thunder Client.

## Entidades

| Entidade | Coleção | Campos | Relacionamentos |
| --- | --- | --- | --- |
| **Usuario** | `usuarios` | `nome`, `email` (único), `senha` (hash), `createdAt`, `updatedAt` | Cria postagens e comentários |
| **Postagem** | `postagens` | `titulo`, `conteudo`, `usuario`, `createdAt`, `updatedAt` | Pertence a um usuário; tem comentários |
| **Comentario** | `comentarios` | `conteudo`, `usuario`, `postagem`, `createdAt`, `updatedAt` | Pertence a um usuário e a uma postagem |

Os campos `usuario` e `postagem` guardam o `_id` (ObjectId) do documento relacionado.

## Tecnologias e dependências

- **Node.js 20.19 ou superior** (exigido pela versão do MongoDB Driver) e **npm**.
- **MongoDB Atlas** (ou outro servidor MongoDB acessível).

Dependências declaradas em `app/package.json`:

| Pacote | Uso |
| --- | --- |
| `express` | Servidor HTTP e rotas |
| `express-session` | Sessões de login |
| `hbs` | Templates Handlebars das páginas |
| `mongodb` | MongoDB Driver oficial (acesso ao banco) |

O hash da senha usa o módulo nativo `crypto` do Node.js (`scrypt` com sal aleatório); por isso não há dependência extra para isso.

## Organização dos arquivos

O projeto segue o padrão **MVC**: as rotas recebem a requisição, os controllers processam e validam, os DAOs acessam o banco e as views exibem as páginas.

```text
.
├── app/
│   ├── app.js                  # Ponto de entrada: conecta ao MongoDB e inicia o servidor
│   ├── server.js               # Configura o Express (middlewares, sessão, views) e monta as rotas
│   ├── package.json
│   ├── config/
│   │   └── db.js               # Conexão com o MongoDB (MongoClient)
│   ├── models/                 # Classes das entidades: Usuario, Postagem, Comentario
│   ├── dao/                    # Acesso ao banco: UsuarioDao, PostagemDao, ComentarioDao
│   ├── controllers/            # Regras e validações: Usuario, Postagem, Comentario, Pagina
│   ├── routes/                 # Rotas Express separadas por assunto
│   │   ├── paginaRoutes.js     #   páginas (GET)
│   │   ├── authRoutes.js       #   login, logout e sessão
│   │   ├── usuarioRoutes.js
│   │   ├── postagemRoutes.js
│   │   └── comentarioRoutes.js
│   ├── middlewares/
│   │   ├── autenticacao.js     # Verifica a sessão antes das rotas protegidas
│   │   └── erros.js            # Respostas 404 para rotas inexistentes
│   ├── views/                  # Templates Handlebars (.hbs)
│   ├── public/                 # Arquivos estáticos
│   ├── utils/
│   │   ├── logger.js           # Gravação dos logs
│   │   ├── senha.js            # Hash e comparação de senha
│   │   └── validacao.js        # Validação de IDs
│   └── logs/                   # Criada automaticamente: errors.log e validations.log
├── .env.example
└── README.md
```

## Configuração do MongoDB Atlas

1. Crie uma conta e um cluster no [MongoDB Atlas](https://www.mongodb.com/atlas/database).
2. Em **Database Access**, crie um usuário de banco de dados com senha.
3. Em **Network Access**, autorize o IP da máquina que vai executar a aplicação (ou `0.0.0.0/0` para testes).
4. No cluster, clique em **Connect** → **Drivers** e copie a connection string.
5. Substitua usuário, senha e cluster na URI e **inclua o nome do banco** (`microblog`) antes do `?`:

   ```text
   mongodb+srv://<usuario>:<senha>@<cluster>.mongodb.net/microblog?retryWrites=true&w=majority
   ```

   Se a senha tiver caracteres especiais (`@`, `:`, `/`, `#` etc.), use URL encoding nesses caracteres.

Não é preciso criar nada no banco: o índice único do e-mail é criado ao iniciar a aplicação, e as coleções (`usuarios`, `postagens`, `comentarios`) são criadas automaticamente no primeiro cadastro.

Consulte também o [guia de configuração do MongoDB no Moodle da UTFPR](https://moodle.utfpr.edu.br/mod/book/view.php?id=2172296).

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `MONGO_URL_ATLAS` | Sim | Connection string do MongoDB (com o nome do banco) |
| `SECRET_KEY` | Sim | Chave usada para assinar o cookie da sessão (qualquer texto longo e aleatório) |
| `PORT_SERVER` | Não | Porta do servidor (padrão: `3000`) |

> **Atenção:** sem `SECRET_KEY`, o servidor inicia, mas **todas** as requisições falham. Defina as três variáveis antes de executar.

## Instalação e execução

1. Instale as dependências na pasta `app`:

   ```bash
   cd app
   npm install
   ```

2. Defina as variáveis de ambiente **no mesmo terminal** e inicie a aplicação.

   **Windows (PowerShell):**

   ```powershell
   $env:PORT_SERVER = "8080"
   $env:SECRET_KEY = "troque-por-uma-chave-aleatoria"
   $env:MONGO_URL_ATLAS = "mongodb+srv://<usuario>:<senha>@<cluster>.mongodb.net/microblog?retryWrites=true&w=majority"
   npm start
   ```

   **Linux ou macOS:**

   ```bash
   export PORT_SERVER=8080
   export SECRET_KEY='troque-por-uma-chave-aleatoria'
   export MONGO_URL_ATLAS='mongodb+srv://<usuario>:<senha>@<cluster>.mongodb.net/microblog?retryWrites=true&w=majority'
   npm start
   ```

   **Alternativa com arquivo `.env`:** copie o `.env.example` da raiz para `app/.env`, preencha os valores e execute, dentro de `app`:

   ```bash
   node --env-file=.env app.js
   ```

   O `npm start` **não** lê o arquivo `.env` sozinho; por isso, nesse caso, use o comando acima.

3. Quando aparecer `Servidor iniciado na porta 8080`, acesse **http://localhost:8080**.

Se a conexão com o MongoDB falhar, a mensagem aparece no terminal e o erro é registrado em `app/logs/errors.log`. Confira a URI, a senha e a liberação do IP no Atlas.

## Páginas (navegador)

| Página | Endereço | Login? |
| --- | --- | --- |
| Lista e busca de postagens | `/` ou `/visualizarPostagens` | Não (com login mostra "Olá, nome" e o botão Sair) |
| Detalhes da postagem e comentários | `/visualizarPostagem/:id` | Não para ver; sim para comentar, atualizar ou excluir |
| Cadastro de usuário | `/cadastroUsuario` | Não (quem já está logado é redirecionado) |
| Login | `/login` | Não (quem já está logado é redirecionado) |
| Criar postagem | `/criarPostagem` | **Sim** (sem login, redireciona para `/login`) |

As páginas são renderizadas pelo servidor com os dados do usuário logado (`res.render`) e carregam postagens e comentários pela API.

## Rotas da API

Todas as respostas são JSON: `{ "<entidade>": { ... } }` em caso de sucesso ou `{ "mensagem": "..." }` em caso de erro.
Rotas marcadas como **protegidas** exigem login (sem sessão, respondem `401`).

### Autenticação

| Método | Rota | Parâmetros | Protegida | Descrição |
| --- | --- | --- | --- | --- |
| POST | `/usuario/login` | body: `email`, `senha` | Não | Verifica as credenciais e cria a sessão |
| POST | `/usuario/logout` | — | Não | Encerra a sessão |
| GET | `/usuario/sessao` | — | Não | Retorna o usuário logado (ou `401`) |

### Usuário

| Método | Rota | Parâmetros | Protegida | Descrição |
| --- | --- | --- | --- | --- |
| POST | `/usuario/cadastrar` | body: `nome`, `email`, `senha`, `confirmarSenha` | Não | Cadastra usuário |
| GET | `/usuario/listar` | — | Não | Lista usuários (sem a senha) |
| GET | `/usuario/detalhar/:id` | params: `id` | Não | Consulta um usuário |
| POST | `/usuario/atualizar/:id` | params: `id`; body: `nome`, `email` e/ou `senha` + `confirmarSenha` | **Sim** | Atualiza a própria conta |
| POST | `/usuario/excluir/:id` | params: `id` | **Sim** | Exclui a própria conta, suas postagens e comentários, e encerra a sessão |

### Postagem

| Método | Rota | Parâmetros | Protegida | Descrição |
| --- | --- | --- | --- | --- |
| POST | `/postagem/cadastrar` | body: `titulo`, `conteudo` | **Sim** | Cria postagem do usuário logado |
| GET | `/postagem/listar` | query: `q` (opcional) | Não | Lista postagens; `q` busca no título e no conteúdo |
| GET | `/postagem/detalhar/:id` | params: `id` | Não | Consulta uma postagem |
| POST | `/postagem/atualizar/:id` | params: `id`; body: `titulo`, `conteudo` | **Sim** (só o autor) | Atualiza a postagem |
| POST | `/postagem/excluir/:id` | params: `id` | **Sim** (só o autor) | Exclui a postagem e seus comentários |

### Comentário

`:id` é o ID da postagem.

| Método | Rota | Parâmetros | Protegida | Descrição |
| --- | --- | --- | --- | --- |
| POST | `/postagem/:id/comentario/cadastrar` | params: `id`; body: `conteudo` | **Sim** | Comenta na postagem |
| GET | `/postagem/:id/comentario/listar` | params: `id` | Não | Lista os comentários da postagem |
| POST | `/postagem/:id/comentario/atualizar/:comentarioId` | params: `id`, `comentarioId`; body: `conteudo` | **Sim** (só o autor) | Atualiza o comentário |
| POST | `/postagem/:id/comentario/excluir/:comentarioId` | params: `id`, `comentarioId` | **Sim** (só o autor) | Exclui o comentário |

### Uso de parâmetros GET e POST

| Tipo | Onde é usado | Exemplo |
| --- | --- | --- |
| GET com query string (`req.query`) | Busca de postagens | `GET /postagem/listar?q=express` |
| GET com parâmetro de rota (`req.params`) | Consultas por ID | `GET /postagem/detalhar/665f1c2e9b1e8a3d4c2b1a00` |
| POST com corpo (`req.body`) | Cadastro, login e atualização | `POST /usuario/login` com `{ "email": "...", "senha": "..." }` |

## Como testar

### Pelo navegador

1. Acesse `http://localhost:8080` e clique em **Criar conta**.
2. Cadastre um usuário e faça **login**.
3. Crie uma postagem em **Criar uma postagem** e volte para a lista; use o campo de busca.
4. Abra a postagem, adicione um comentário e use os botões **Editar** e **Excluir** no comentário e na postagem.
5. Clique em **Sair** e tente acessar `http://localhost:8080/criarPostagem`: você será redirecionado para o login.
6. Com um segundo usuário, abra a postagem do primeiro: os botões de atualizar e excluir não aparecem.

### Pela API (login e rotas protegidas)

O login cria um **cookie de sessão** (`connect.sid`) que precisa ser reenviado nas rotas protegidas.

- **Postman, Insomnia ou Thunder Client:** guardam e reenviam o cookie automaticamente depois do login. Use o método e a URL das tabelas acima e, nas requisições com corpo, envie **Body → raw → JSON**.
- **curl:** use `-c cookies.txt` no login para salvar o cookie e `-b cookies.txt` nas requisições seguintes.

Passo a passo com curl. Os comandos usam a sintaxe do **bash** (Linux, macOS ou Git Bash no Windows); no PowerShell, prefira o Postman/Thunder Client.

```bash
# 1. Cadastrar
curl -X POST http://localhost:8080/usuario/cadastrar \
  -H "Content-Type: application/json" \
  -d '{"nome":"Ana","email":"ana@email.com","senha":"123456","confirmarSenha":"123456"}'

# 2. Tentar criar postagem SEM login → 401 "Faça login para realizar esta operação."
curl -X POST http://localhost:8080/postagem/cadastrar \
  -H "Content-Type: application/json" \
  -d '{"titulo":"Olá","conteudo":"Primeira postagem"}'

# 3. Login com senha errada → 401 "Email ou senha incorretos."
curl -X POST http://localhost:8080/usuario/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ana@email.com","senha":"errada"}'

# 4. Login correto (salva o cookie da sessão)
curl -c cookies.txt -X POST http://localhost:8080/usuario/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ana@email.com","senha":"123456"}'

# 5. Ver o usuário da sessão
curl -b cookies.txt http://localhost:8080/usuario/sessao

# 6. Criar postagem COM login → 201 (anote o "id" retornado)
curl -b cookies.txt -X POST http://localhost:8080/postagem/cadastrar \
  -H "Content-Type: application/json" \
  -d '{"titulo":"Olá","conteudo":"Primeira postagem"}'

# 7. Listar e buscar
curl "http://localhost:8080/postagem/listar?q=primeira"

# 8. Comentar, atualizar e excluir (troque <ID_POSTAGEM> e <ID_COMENTARIO>)
curl -b cookies.txt -X POST http://localhost:8080/postagem/<ID_POSTAGEM>/comentario/cadastrar \
  -H "Content-Type: application/json" -d '{"conteudo":"Ótimo post!"}'
curl -b cookies.txt -X POST http://localhost:8080/postagem/<ID_POSTAGEM>/comentario/atualizar/<ID_COMENTARIO> \
  -H "Content-Type: application/json" -d '{"conteudo":"Comentário atualizado"}'
curl -b cookies.txt -X POST http://localhost:8080/postagem/<ID_POSTAGEM>/comentario/excluir/<ID_COMENTARIO>

# 9. Atualizar e excluir a postagem
curl -b cookies.txt -X POST http://localhost:8080/postagem/atualizar/<ID_POSTAGEM> \
  -H "Content-Type: application/json" -d '{"titulo":"Título novo","conteudo":"Conteúdo novo"}'
curl -b cookies.txt -X POST http://localhost:8080/postagem/excluir/<ID_POSTAGEM>

# 10. Logout e nova tentativa → 401
curl -b cookies.txt -X POST http://localhost:8080/usuario/logout
curl -b cookies.txt -X POST http://localhost:8080/postagem/cadastrar \
  -H "Content-Type: application/json" -d '{"titulo":"x","conteudo":"x"}'
```

Para testar a verificação de autoria, cadastre e faça login com um segundo usuário (salvando em outro arquivo, por exemplo `-c cookies2.txt`) e tente atualizar ou excluir a postagem do primeiro: a resposta será `403`.

## Validações e respostas de erro

| Situação | Status | Exemplo de mensagem |
| --- | --- | --- |
| Campo obrigatório vazio ou ausente | 400 | `Informe o título e o conteúdo da postagem.` |
| Dado inválido (e-mail, senha curta, senhas diferentes) | 400 | `A senha deve ter pelo menos 6 caracteres.` |
| ID em formato inválido | 400 | `Informe um ID de postagem válido.` |
| Login incorreto | 401 | `Email ou senha incorretos.` |
| Operação sem login | 401 | `Faça login para realizar esta operação.` |
| Alterar recurso de outro usuário | 403 | `Você só pode editar suas próprias postagens.` |
| Registro não encontrado | 404 | `Postagem não encontrada.` |
| Rota inexistente | 404 | `Rota não encontrada.` (API) ou página de erro (navegador) |
| E-mail já cadastrado | 409 | `Já existe um usuário cadastrado com este email.` |
| Falha no banco ou erro inesperado | 500 | `Erro ao consultar postagens.` |

As mensagens não expõem detalhes internos; os detalhes técnicos ficam apenas nos logs.

## Logs

Os arquivos ficam em `app/logs/` (a pasta é criada automaticamente) e cada linha tem **data, horário, operação e mensagem**:

- `errors.log` — exceções (falha de conexão com o MongoDB, erro em operação do banco etc.):

  ```text
  27/11/2026 21:09:43 - MongoServerError - E11000 duplicate key error ... - Operação: Cadastrar usuário
  ```

- `validations.log` — resultado de cada validação (aprovada ou reprovada), incluindo login, autenticação, autoria e registros não encontrados:

  ```text
  27/11/2026 21:10:02 - Validação REPROVADA - Credenciais de login corretas - Operação: Login
  27/11/2026 21:10:15 - Validação REPROVADA - Usuário autenticado - Operação: POST /postagem/cadastrar
  ```
