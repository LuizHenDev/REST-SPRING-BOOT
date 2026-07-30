# ERP Industrial

Monorepo do sistema ERP industrial focado no gerenciamento de **ordens de producao (OPs)**: API REST em Spring Boot e interface web em Angular no mesmo repositorio.

## Estrutura

```
.
├── backend/    API REST Spring Boot (Java 21 + Maven)
└── frontend/   SPA Angular + Angular Material
```

Cada modulo tem seu proprio README com detalhes:

- [backend/README.md](backend/README.md) - dominios, endpoints, regras de status e banco H2
- [frontend/README.md](frontend/README.md) - telas, rotas e estrutura do app

## Sobre o sistema

O sistema cobre o ciclo basico de producao industrial:

1. Cadastro de produtos (codigo, nome e unidade de medida)
2. Cadastro de maquinas (codigo, nome, tipo e capacidade horaria)
3. Criacao de ordens de producao vinculadas a um produto
4. Definicao de operacoes (etapas) dentro de cada ordem, com maquina e tempo padrao
5. Controle de status da ordem e das operacoes ao longo da execucao

### Status da Ordem de Producao

`PLANNED` -> `RELEASED` -> `IN_PROGRESS` -> `COMPLETED`

Tambem e possivel cancelar (`CANCELLED`) a partir de estados anteriores a conclusao.

### Status da Operacao

`PENDING` -> `READY` -> `IN_PROGRESS` -> `COMPLETED`

## Requisitos

- Java 21+
- Maven 3.9+
- Node.js 22.22.3+ (ou 24.15.0+ / 26+) e npm

## Como executar

O backend precisa estar rodando antes do frontend. Use dois terminais.

### 1. Backend (porta 8080)

```bash
cd backend
mvn spring-boot:run
```

API disponivel em `http://localhost:8080`.

### 2. Frontend (porta 4200)

```bash
cd frontend
npm install
npm start
```

Interface disponivel em `http://localhost:4200`.

## Enderecos uteis

| Recurso | URL |
| --- | --- |
| Interface web | `http://localhost:4200` |
| API | `http://localhost:8080` |
| Swagger UI | `http://localhost:8080/swagger-ui.html` |
| OpenAPI JSON | `http://localhost:8080/v3/api-docs` |
| Console H2 | `http://localhost:8080/h2-console` |

## Testes

```bash
cd backend && mvn test
```

```bash
cd frontend && npm test
```

## Integracao

O frontend aponta para a API em `frontend/src/environments/environment.ts`. O backend libera CORS para `http://localhost:4200` em `backend/src/main/java/com/LuizHenDev/REST_SPRING_BOOT/config/WebConfig.java`.

O banco H2 e em memoria, portanto os dados sao reiniciados a cada restart da API.
