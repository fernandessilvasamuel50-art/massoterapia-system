# Massoterapia Care

Sistema profissional para gestao de ficha de anamnese e agendamento de clinica/massoterapeuta, estruturado em monorepo com Next.js, NestJS, Prisma ORM e PostgreSQL.

## Stack

- Web: Next.js App Router, TypeScript, Tailwind CSS
- API: NestJS, TypeScript, JWT, bcrypt, class-validator
- Banco: Supabase PostgreSQL em producao ou PostgreSQL local em desenvolvimento
- ORM: Prisma com migrations versionadas
- Monorepo: npm workspaces

## Estrutura

```txt
massoterapia-system/
  apps/
    web/       # Next.js
    api/       # NestJS + Prisma
  packages/
    shared/    # Tipos, enums e constantes compartilhadas
  scripts/
    clean.mjs
  docker-compose.yml
  .env.example
  README.md
```

## Instalar

```bash
cd massoterapia-system
npm install
```

## Variaveis de ambiente

Crie os arquivos a partir dos exemplos:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

API em `apps/api/.env`:

```env
DATABASE_URL="postgresql://postgres.PROJECT_REF:SUPABASE_PASSWORD@aws-0-REGION.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://postgres:SUPABASE_PASSWORD@db.PROJECT_REF.supabase.co:5432/postgres"
JWT_SECRET="troque-por-um-segredo-forte"
JWT_EXPIRES_IN="7d"
FRONTEND_URL="https://seu-projeto.vercel.app"
CORS_ORIGINS="http://localhost:3000,https://seu-projeto.vercel.app"
BREVO_API_KEY=""
MAIL_FROM="atendimento@seudominio.com"
MAIL_FROM_NAME="Massoterapia Care"
ADMIN_NOTIFICATION_EMAIL="admin@massoterapia.com"
```

Web em `apps/web/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

Em producao na Vercel, `NEXT_PUBLIC_API_URL` deve apontar para a URL publica do backend no Render, por exemplo:

```env
NEXT_PUBLIC_API_URL=https://massoterapia-api.onrender.com
```

## Supabase PostgreSQL

O sistema foi preparado para usar Supabase como banco principal em producao.

1. Acesse o Supabase Dashboard.
2. Crie um novo projeto.
3. Defina uma senha forte para o banco.
4. No projeto, clique em `Connect`.
5. Copie a connection string do pooler para `DATABASE_URL`.
6. Copie a connection string direta para `DIRECT_URL`.
7. Substitua `PROJECT_REF`, `REGION` e `SUPABASE_PASSWORD` pelos valores reais.

### DATABASE_URL

Use para trafego da aplicacao em runtime. Em deploy serverless ou auto-scaling, prefira o Supavisor Transaction Pooler, normalmente na porta `6543`.

Exemplo:

```env
DATABASE_URL="postgresql://postgres.PROJECT_REF:SUPABASE_PASSWORD@aws-0-REGION.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1"
```

### DIRECT_URL

Use para migrations, seed, Prisma Studio e operacoes administrativas. Ela deve apontar direto para o Postgres do projeto, normalmente na porta `5432`.

Exemplo:

```env
DIRECT_URL="postgresql://postgres:SUPABASE_PASSWORD@db.PROJECT_REF.supabase.co:5432/postgres"
```

Observacao: a conexao direta do Supabase pode exigir IPv6, dependendo do ambiente. Se sua rede/deploy nao suportar IPv6, use as opcoes de pooler indicadas pelo Supabase ou o add-on IPv4.

## Prisma

O datasource do schema Prisma usa `DATABASE_URL` para runtime e `DIRECT_URL` para operacoes diretas:

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
```

O arquivo `apps/api/prisma.config.ts` centraliza a configuracao moderna do Prisma CLI, remove a necessidade de `package.json#prisma` e usa `DIRECT_URL` quando disponivel para comandos de banco.

### Comandos de banco

Gerar Prisma Client:

```bash
npm run db:generate
```

Aplicar migrations em producao:

```bash
npm run db:migrate
```

Aplicar schema sem migration local:

```bash
npm run db:push
```

Abrir Prisma Studio:

```bash
npm run db:studio
```

Criar admin inicial:

```bash
npm run db:seed
```

Credenciais do admin padrao:

- email: `admin@massoterapia.com`
- senha: `Admin@123456`

## Desenvolvimento local

Voce pode usar Supabase mesmo em desenvolvimento. Se preferir PostgreSQL local com Docker:

```bash
docker compose up -d
```

Nesse caso, ajuste `apps/api/.env`:

```env
DATABASE_URL="postgresql://massoterapia:massoterapia123@localhost:5432/massoterapia_db?schema=public"
DIRECT_URL="postgresql://massoterapia:massoterapia123@localhost:5432/massoterapia_db?schema=public"
```

Rodar API e Web juntos:

```bash
npm run dev
```

Ou em terminais separados:

```bash
npm run dev:api
npm run dev:web
```

URLs:

- Web: `http://localhost:3000`
- API: `http://localhost:3001`
- Health check: `http://localhost:3001/health`

## Build e validacao

```bash
npm run typecheck
npm run build
```

Limpar caches de build:

```bash
npm run clean
```

Limpar apenas o `.next`:

```bash
npm run clean:web
```

## Deploy em producao

### API NestJS

1. Configure as variaveis no provedor de deploy:
   - `DATABASE_URL`
   - `DIRECT_URL`
   - `JWT_SECRET`
   - `JWT_EXPIRES_IN`
   - `FRONTEND_URL`
   - `CORS_ORIGINS`
   - `BREVO_API_KEY`
   - `MAIL_FROM`
   - `MAIL_FROM_NAME`
   - `ADMIN_NOTIFICATION_EMAIL`
   - `PORT`, se o provedor exigir
2. Rode no pipeline:

```bash
npm install
npm run db:generate
npm run db:migrate
npm run build --workspace @massoterapia/api
npm run db:seed
```

3. Start command:

```bash
npm run start --workspace @massoterapia/api
```

### Render

No Render, configure a API como Web Service usando o workspace `@massoterapia/api`.

Build command:

```bash
npm install && npm run db:generate && npm run build --workspace @massoterapia/api
```

Start command:

```bash
npm run start --workspace @massoterapia/api
```

Antes do primeiro acesso em producao, rode as migrations e o seed pelo shell/job do Render:

```bash
npm run db:migrate
npm run db:seed
```

Configure `FRONTEND_URL` com o dominio final da Vercel e `CORS_ORIGINS` com todas as origens permitidas separadas por virgula. O backend tambem permite localhost e previews `.vercel.app`, sem usar `*` com credenciais.

### Web Next.js

1. Configure:

```env
NEXT_PUBLIC_API_URL=https://sua-api-em-producao.com
```

2. Rode:

```bash
npm run build --workspace @massoterapia/web
```

3. Start command:

```bash
npm run start --workspace @massoterapia/web
```

### Vercel

Na Vercel, publique o app `apps/web`.

Environment variable:

```env
NEXT_PUBLIC_API_URL=https://sua-api-no-render.onrender.com
```

Se o dominio da Vercel mudar, atualize tambem `FRONTEND_URL` e `CORS_ORIGINS` no Render.

## Brevo

O backend envia e-mails transacionais pela API HTTP oficial do Brevo, usando `POST https://api.brevo.com/v3/smtp/email`.

1. Crie uma conta no Brevo.
2. Configure e valide o remetente ou dominio.
3. Gere uma API key com permissao para e-mails transacionais.
4. Configure no Render:

```env
BREVO_API_KEY="sua-chave-brevo"
MAIL_FROM="atendimento@seudominio.com"
MAIL_FROM_NAME="Massoterapia Care"
ADMIN_NOTIFICATION_EMAIL="email-da-massoterapeuta@dominio.com"
FRONTEND_URL="https://seu-projeto.vercel.app"
```

Eventos que enviam e-mail:

- cliente cria conta
- cliente envia ou atualiza ficha de anamnese
- cliente solicita agendamento
- admin recebe novo agendamento para analisar
- admin confirma agendamento
- admin cancela agendamento

Se `BREVO_API_KEY` ou `MAIL_FROM` nao estiverem configurados, o sistema registra aviso no log e nao bloqueia cadastro, ficha ou agendamento.

## Rotas principais da API

Auth:

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`

Anamnese:

- `GET /anamnesis/me`
- `POST /anamnesis`
- `PUT /anamnesis/me`
- `GET /anamnesis/:userId/admin`

Agendamentos:

- `POST /appointments`
- `GET /appointments/me`
- `GET /appointments/admin`
- `PATCH /appointments/:id/status`
- `PATCH /appointments/:id/internal-notes`

Admin:

- `GET /admin/dashboard`
- `GET /admin/clients`
- `GET /admin/clients/:id`
- `POST /admin/clients/:id/notes`
- `GET /admin/clients/:id/notes`

## Regras implementadas

- Cliente acessa somente seus proprios dados.
- Admin acessa clientes, fichas, alertas, agendamentos e observacoes internas.
- Senhas sao armazenadas com hash bcrypt.
- JWT protege rotas autenticadas.
- Guards separam acesso `CLIENT` e `ADMIN`.
- Nao e permitido agendar sem ficha preenchida.
- Antes de agendar, o cliente confirma se a ficha continua atualizada.
- Cada cliente possui uma unica ficha ativa.
- O cadastro armazena endereco residencial/de atendimento para deslocamento da massoterapeuta.
- O painel admin possui atalho para chamar cliente pelo WhatsApp.
- Agendamentos iniciam em `PENDING_ANALYSIS` para indicar analise da ficha antes da confirmacao.
- A ficha pode ser editada e incrementa versao interna para historico futuro.
- O backend calcula `riskLevel` como `LOW`, `MEDIUM` ou `HIGH`.
- Consentimento LGPD e obrigatorio.

## Referencias oficiais

- Supabase Prisma guide: https://supabase.com/docs/guides/database/prisma
- Supabase connection strings: https://supabase.com/docs/guides/database/connecting-to-postgres
- Prisma config reference: https://www.prisma.io/docs/orm/reference/prisma-config-reference
