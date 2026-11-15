# Veloce — Sistema de Aluguel de Carros

Aplicação web para clientes solicitarem e acompanharem aluguéis de automóveis e para agentes analisarem pedidos e registrarem contratos de crédito.

## Stack

- Java 25 e Spring Boot 4.0.x, API REST em arquitetura MVC por camadas.
- React + Vite.
- PostgreSQL hospedado no Supabase.
- Spring Security com JWT e senhas BCrypt.
- UML em PlantUML.

## Funcionalidades implementadas

**Cliente:** cadastro e login; consulta, atualização e exclusão do próprio perfil; até três rendimentos; consulta de veículos; criação, alteração e cancelamento de pedidos; acompanhamento de status.

**Agente (empresa ou banco):** consulta de pedidos e clientes; cadastro e exclusão de veículos; avaliação financeira com observação, aprovação ou reprovação.

**Agente bancário:** registro de contrato de crédito para pedido aprovado, com valor, taxa e parcelas. A API impede contrato duplicado e exige que o agente autenticado seja um banco.

## Estrutura

```text
backend/aluguel-carros-bh/    API Spring Boot (controller, service, repository, model, DTO)
frontend/                     React + Vite (login, cadastro e painéis por perfil)
docs/diagramas/               casos de uso, classes e pacotes (PlantUML)
docs/documentação/            schema PostgreSQL do Supabase
```

## Configuração e execução local

### Banco Supabase

1. Crie um projeto PostgreSQL no Supabase.
2. Execute [`schema.sql`](docs/documentação/schema.sql) no SQL Editor.
3. Crie pelo menos um agente e/ou banco nas tabelas `usuario`, `agente` e `empresa` ou `banco`. `usuario.senha` deve conter um hash BCrypt; a aplicação não aceita senha em texto puro. `usuario.papel` usa `CLIENTE`, `EMPRESA` ou `BANCO`.

### Back-end

Configure as variáveis de ambiente no terminal (não as grave no Git):

```powershell
$env:SUPABASE_DB_URL = "jdbc:postgresql://<host>:5432/postgres"
$env:SUPABASE_DB_USERNAME = "postgres.<project-id>"
$env:SUPABASE_DB_PASSWORD = "<database-password>"
$env:APP_JWT_SECRET = "<random-secret-with-at-least-32-characters>"
$env:APP_CORS_ORIGENS = "http://localhost:5173"
```

Depois execute:

```powershell
cd backend/aluguel-carros-bh
.\mvnw.cmd spring-boot:run
```

A API estará em `http://localhost:8080`. `APP_CORS_ORIGENS` aceita uma lista de origens separadas por vírgula; em produção, configure somente os domínios do front-end. O back-end valida o schema existente (`ddl-auto=validate`).

### Front-end

```powershell
cd frontend
npm ci
npm run dev
```

Acesse `http://localhost:5173`. Se necessário, defina `VITE_API_URL` no ambiente do Vite; o padrão é `http://localhost:8080`.

## Rotas principais

| Método | Rota | Acesso | Função |
|---|---|---|---|
| POST | `/api/auth/login` | Público | Autentica e retorna JWT, perfil e tipo de agente |
| POST | `/api/clientes` | Público | Cadastra cliente |
| GET/PUT/DELETE | `/api/clientes/{id}` | Dono do perfil; agentes podem consultar | CRUD do perfil |
| GET | `/api/clientes` | Agente | Lista clientes |
| GET | `/api/automoveis` | Autenticado | Lista veículos |
| POST/PUT/DELETE | `/api/automoveis[/{id}]` | Agente | Gerencia veículos |
| POST | `/api/pedidos` | Cliente | Cria pedido |
| GET | `/api/pedidos/meus` | Cliente | Lista os próprios pedidos |
| GET | `/api/pedidos` | Agente | Lista pedidos para análise |
| PUT/PATCH | `/api/pedidos/{id}` / `/api/pedidos/{id}/cancelar` | Cliente dono | Altera ou cancela pedido conforme o status |
| PATCH | `/api/pedidos/{id}/analise` | Agente | Assume pedido e inicia a análise |
| POST | `/api/pedidos/{id}/avaliacao` | Agente | Registra parecer financeiro |
| POST | `/api/pedidos/{id}/contrato` | Banco agente | Registra crédito em pedido aprovado |

O cadastro público cria apenas clientes. Agentes são contas institucionais criadas e mantidas pela administração do banco de dados.

## Modelagem e requisitos

- [Diagrama de casos de uso](docs/diagramas/casos-de-uso.puml)
- [Diagrama de classes](docs/diagramas/classes.puml)
- [Diagrama de pacotes (visão lógica)](docs/diagramas/pacotes.puml)
- [Histórias do usuário e critérios de aceite](docs/diagramas/historias-do-usuario.md)
- [Revisão do modelo inicial](docs/diagramas/revisao-modelagem.md)
- [Diagrama de classes inicial preservado](docs/documentação/Diagrama_Carro.jpeg)

Os modelos documentam o fluxo final implementado. Decisões de protótipo: login por e-mail; pedidos só podem ser alterados em `CRIADO` e cancelados em `CRIADO` ou `EM_ANALISE`; agente assume um pedido (`EM_ANALISE`) antes de emitir parecer; parecer positivo ou negativo finaliza o pedido; contrato de crédito é opcional e exclusivo de um banco agente.

## Validação

```powershell
cd frontend
npm run lint
npm run build
```

```powershell
cd backend/aluguel-carros-bh
.\mvnw.cmd test
```
