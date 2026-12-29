# create-astra

A CLI tool that scaffolds Express starter projects with everything wired up automatically. No more manually editing config files, no more copy-pasting boilerplate.

```bash
npx create-astra
```

---

## The problem

Every time you start a backend project you repeat the same steps. Install dependencies, write a tsconfig, connect Prisma to a database adapter, write a docker-compose, set up a CI pipeline. It works but it's tedious and easy to get wrong.

create-astra does all of that in one command.

---

## What it sets up

Depending on your selections, create-astra generates a fully wired project with:

- Express app with a working entry point
- TypeScript configured correctly for Node.js
- Prisma with schema, config, adapter, and generated client
- Docker Compose with a postgres service wired to your env vars
- GitHub Actions CI pipeline that matches your stack
- `.env` and `.env.example` with all required variables
- `.gitignore` with sensible defaults
- `package.json` with all scripts ready to use

---

## Usage

Use Node.js 24 and npm. The CLI supports Node.js 20.12 or newer. If you select Prisma 7, use Node.js 20.19.x or later in the 20.x line, 22.12 or later in the 22.x line, or 24+.

Choose a new folder name like `my-app`. Press Space to select extras or Enter to skip them all.

```bash
npx create-astra
```

Follow the interactive prompts:

```
What is your project name? my-app
Select a language: Node.js
Select a framework: Express (TypeScript)
Select extra features: Prisma, Docker, GitHub Actions CI
```

Then:

```bash
cd my-app
npm run dev
```

---

## Generated scripts

| Script | What it does |
|---|---|
| `npm run dev` | starts the dev server |
| `npm run build` | compiles TypeScript |
| `npm run start` | runs the compiled app |
| `npm run db:generate` | generates the Prisma client |
| `npm run db:migrate` | runs database migrations |
| `npm run db:studio` | opens Prisma Studio |

---

## After setup

The server reads `PORT` from `.env` and defaults to http://localhost:3000. Docker users can run `docker compose up --build` instead of starting the server locally.

If you selected Prisma, Astra already ran `npm run db:generate`. To start using the database:

1. With Docker, run `docker compose up -d postgres`. Otherwise, set `DATABASE_URL` in `.env` to your PostgreSQL connection string.
2. Add your first model to `prisma/schema.prisma`.
3. Run `npm run db:migrate -- --name init`, then `npm run db:generate` whenever the schema changes.
4. Import the client from `src/lib/prisma` in your routes.

The bundled database credentials are for local development only. The app container connects to `postgres` on the Compose network. Local commands use `localhost`. Rebuild the image after changing the schema.

---

## Supported stacks

| Language | Framework | Status |
|---|---|---|
| Node.js | Express (JavaScript) | available |
| Node.js | Express (TypeScript) | available |


Want to add support for a new language or framework? See [CONTRIBUTING.md](./CONTRIBUTING.md).

---

## Supported plugins

| Plugin | What it adds |
|---|---|
| Prisma | schema, config, adapter, client, db scripts |
| Docker | Dockerfile, docker-compose, .dockerignore |
| GitHub Actions CI | GitHub Actions pipeline |

Want to add a new plugin? See [CONTRIBUTING.md](./CONTRIBUTING.md).

---

## Local development

```bash
git clone https://github.com/reyschwartz19/astra.git
cd astra
npm ci
npm test
npm run dev
```

`npm test` installs dependencies in temporary projects and checks both Express variants. Use Node.js 24 with npm registry access. No running database or Docker daemon is needed.

---

## License

MIT
