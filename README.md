# Sistemas Monolíticos: API e Testes End-to-End

Projeto baseado no template oficial do curso ([devfullcycle/fc-monolito](https://github.com/devfullcycle/fc-monolito)).
Expõe os módulos do monólito via API REST (Express), permitindo o fluxo completo de uma compra por HTTP.

## O que foi implementado

- **Módulo `invoice`**: gera e consulta notas fiscais (`generate` e `find`).
- **Módulo `checkout`**: use case `PlaceOrder`. Valida cliente e estoque, busca os preços no catálogo, processa o pagamento e, se aprovado, gera a nota fiscal.
- **`product-adm`**: aceita `salesPrice` (opcional), lido pelo `store-catalog`, e aguarda a gravação do produto.
- **API** em `src/infrastructure/api`, com testes E2E (Supertest) em `src/infrastructure/api/__tests__`.

## Endpoints

| Método | Rota | Status | Descrição |
|---|---|---|---|
| POST | `/products` | 201 | Cadastra produto |
| POST | `/clients` | 201 | Cadastra cliente |
| POST | `/checkout` | 200 | Realiza a compra |
| GET | `/invoice/:id` | 200 | Consulta nota fiscal |

Erros de validação retornam 400; nota fiscal inexistente retorna 404.

Exemplos de body:

```json
// POST /products
{ "name": "Monitor", "description": "27 pol", "purchasePrice": 500, "salesPrice": 900, "stock": 5 }

// POST /clients
{ "name": "Ana", "email": "ana@x.com", "document": "123",
  "address": { "street": "Rua 1", "number": "10", "complement": "Apto 2",
               "city": "Recife", "state": "PE", "zipCode": "50000-000" } }

// POST /checkout
{ "clientId": "<id do cliente>", "products": [{ "productId": "<id do produto>" }] }
```

O pagamento é aprovado quando o total é >= 100 (regra do módulo `payment`). Aprovado: pedido `approved` com `invoiceId`. Recusado: pedido `pending` e `invoiceId` nulo.

## Pré-requisitos

- Node.js 18 ou superior (testado com Node 22)
- npm

> Ajustes no template para rodar em versões atuais: `sqlite3` 5.0.2 -> 5.1.7, `@types/node` fixado na 16 e `useDefineForClassFields: false` no `.swcrc` (sem isso o SWC atual quebra os models do Sequelize e os testes de banco do próprio template falham).

## Como rodar

```bash
npm install
npm run dev
```

A API sobe em `http://localhost:3000` (ou na porta da variável `PORT`), com SQLite em memória.

## Como rodar os testes

```bash
npm run test
```

Faz a checagem de tipos (`tsc --noEmit`) e roda **todos** os testes com Jest: unitários, de integração e E2E.

Apenas os E2E:

```bash
npx jest src/infrastructure/api
```
