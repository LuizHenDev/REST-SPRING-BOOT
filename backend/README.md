# ERP Industrial - API REST

API backend de um sistema ERP industrial focado no gerenciamento de **ordens de producao (OPs)**. O projeto foi desenvolvido com Spring Boot para estudo de arquitetura em camadas, validacao, persistencia JPA e exposicao de endpoints REST.

Este e o modulo `backend/` do monorepo. A API e consumida pelo frontend Angular em `frontend/` (veja o [README da raiz](../README.md)).

## Sobre o sistema

O sistema cobre o ciclo basico de producao industrial:

1. Cadastro de produtos (codigo, nome e unidade de medida)
2. Criacao de ordens de producao vinculadas a um produto
3. Definicao de operacoes (etapas) dentro de cada ordem
4. Controle de status da ordem e das operacoes ao longo da execucao

### Dominios

| Dominio | Descricao |
| --- | --- |
| **Produto** | Item manufaturado. Possui codigo unico, nome, unidade e flag de ativo. A exclusao e logica (inativacao). |
| **Ordem de Producao** | Documento que planeja a fabricacao de um produto: numero, quantidade planejada, datas e status. |
| **Operacao** | Etapa do roteiro da ordem (sequencia + descricao), com status proprio. |

### Status da Ordem de Producao

`PLANNED` -> `RELEASED` -> `IN_PROGRESS` -> `COMPLETED`

Tambem e possivel cancelar (`CANCELLED`) a partir de estados anteriores a conclusao, conforme as regras do service.

### Status da Operacao

`PENDING` -> `READY` -> `IN_PROGRESS` -> `COMPLETED`

### Arquitetura

```
controller  ->  service  ->  repository  ->  H2 (JPA)
                |
               DTOs (request / response)
```

- Controllers expõem endpoints REST
- Services concentram regras de negocio e transicoes de status
- Repositories usam Spring Data JPA
- Validacao via Bean Validation nos DTOs
- Erros tratados por `GlobalExceptionHandler` (ProblemDetail)
- CORS habilitado para `http://localhost:4200`

## Requisitos

- Java 21+
- Maven 3.9+ (ou use o IntelliJ para rodar a classe `Startup`)

## Como executar a API

Todos os comandos abaixo rodam a partir do diretorio `backend/`.

### Pelo IntelliJ

1. Abra o monorepo e importe o projeto Maven a partir de `backend/pom.xml`
2. Localize a classe `com.LuizHenDev.REST_SPRING_BOOT.Startup`
3. Execute o metodo `main`
4. A API ficara disponivel em `http://localhost:8080`

### Pelo Maven

```bash
mvn spring-boot:run
```

Ou:

```bash
mvn clean package
java -jar target/REST-SPRING-BOOT-0.0.1-SNAPSHOT.jar
```

### Testes

```bash
mvn test
```

## Endpoints principais

Documentacao OpenAPI/Swagger:

- Swagger UI: `http://localhost:8080/swagger-ui.html`
- OpenAPI JSON: `http://localhost:8080/v3/api-docs`

### Produtos (`/products`)

| Metodo | Caminho | Descricao |
| --- | --- | --- |
| `GET` | `/products` | Lista produtos ativos |
| `GET` | `/products/{id}` | Busca produto ativo por id |
| `POST` | `/products` | Cria produto |
| `PUT` | `/products/{id}` | Atualiza produto |
| `DELETE` | `/products/{id}` | Inativa produto |

Exemplo de body (`POST` / `PUT`):

```json
{
  "code": "P001",
  "name": "Parafuso M6",
  "unit": "UN"
}
```

### Maquinas (`/machines`)

| Metodo | Caminho | Descricao |
| --- | --- | --- |
| `GET` | `/machines` | Lista maquinas ativas |
| `GET` | `/machines/{id}` | Busca maquina ativa por id |
| `POST` | `/machines` | Cria maquina |
| `PUT` | `/machines/{id}` | Atualiza maquina |
| `DELETE` | `/machines/{id}` | Inativa maquina |

Exemplo de body (`POST` / `PUT`):

```json
{
  "code": "MAQ-001",
  "name": "Serra Principal",
  "type": "Corte",
  "hourlyCapacity": 120
}
```

### Ordens de Producao (`/production-orders`)

| Metodo | Caminho | Descricao |
| --- | --- | --- |
| `GET` | `/production-orders` | Lista ordens |
| `GET` | `/production-orders/{id}` | Detalhe da ordem (com operacoes) |
| `POST` | `/production-orders` | Cria ordem |
| `PATCH` | `/production-orders/{id}/status?status=RELEASED` | Altera status |

Exemplo de body (`POST`):

```json
{
  "number": "OP-2026-001",
  "productId": 1,
  "plannedQuantity": 100,
  "plannedStart": "2026-08-01",
  "plannedEnd": "2026-08-10"
}
```

### Operacoes (`/production-orders/{orderId}/operations`)

| Metodo | Caminho | Descricao |
| --- | --- | --- |
| `GET` | `/production-orders/{orderId}/operations` | Lista operacoes da ordem |
| `POST` | `/production-orders/{orderId}/operations` | Adiciona operacao |
| `PUT` | `/production-orders/{orderId}/operations/{operationId}/resource` | Atualiza maquina e tempo padrao da operacao |
| `PATCH` | `/production-orders/{orderId}/operations/{operationId}/status?status=READY` | Altera status da operacao |

Exemplo de body (`POST`):

```json
{
  "sequence": 1,
  "description": "Corte",
  "machineId": 1,
  "standardTimeMinutes": 30
}
```

## Banco de dados

O projeto usa H2 em memoria:

- URL JDBC: `jdbc:h2:mem:erpdb`
- Usuario: `sa`
- Senha: (vazia)
- Console H2: `http://localhost:8080/h2-console`

Os dados sao reiniciados a cada restart da aplicacao.

## Frontend

O frontend Angular fica em `frontend/`, no mesmo monorepo.

### Como executar o frontend

1. Certifique-se de que a API esta rodando em `http://localhost:8080`
2. Na raiz do monorepo:

```bash
cd frontend
npm install
npm start
```

3. Acesse `http://localhost:4200`

A interface permite cadastrar produtos, criar ordens de producao, gerenciar status e adicionar/alterar operacoes do roteiro. Detalhes em [frontend/README.md](../frontend/README.md).
