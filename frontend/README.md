# ERP Industrial - Frontend Angular

Interface web do sistema ERP industrial de ordens de producao (OPs). Este e o modulo `frontend/` do monorepo e consome a API REST Spring Boot em `backend/` (veja o [README da raiz](../README.md)).

## Sobre o sistema

O frontend oferece as telas para operar o ciclo de producao:

- Cadastro, edicao e inativacao de produtos
- Cadastro, edicao e inativacao de maquinas
- Listagem e criacao de ordens de producao
- Detalhe da ordem com resumo, progresso e mudanca de status
- Inclusao de operacoes com maquina e tempo padrao

Stack:

- Angular 22
- Angular Material
- TypeScript
- HttpClient com interceptor de erros

A API esperada fica em `http://localhost:8080` (configurado em `src/environments/environment.ts`).

## Requisitos

- Node.js 22.22.3+ (ou 24.15.0+ / 26+)
- npm
- Angular CLI (opcional, se preferir usar `ng` globalmente)
- Backend Spring Boot rodando na porta 8080

## Como executar

1. Suba a API do modulo `backend/` (porta 8080): `cd backend && mvn spring-boot:run`
2. No diretorio `frontend/`:

```bash
npm install
npm start
```

3. Abra o navegador em `http://localhost:4200`.

Equivalente com Angular CLI:

```bash
npx ng serve
```

## Build de producao

```bash
npm run build
```

Os artefatos ficam em `dist/ERP-ANGULAR`.

## Estrutura principal

```
src/app/
  core/           models, services HTTP e interceptor
  features/       telas de produtos, maquinas e ordens de producao
  shared/         status badge e dialog de confirmacao
```

## Rotas

| Rota | Tela |
| --- | --- |
| `/products` | Lista de produtos |
| `/products/new` | Novo produto |
| `/products/:id/edit` | Editar produto |
| `/machines` | Lista de maquinas |
| `/machines/new` | Nova maquina |
| `/machines/:id/edit` | Editar maquina |
| `/orders` | Lista de ordens |
| `/orders/new` | Nova ordem |
| `/orders/:id` | Detalhe da ordem e operacoes |
