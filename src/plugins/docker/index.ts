import type { Plugin, ProjectOptions } from '../types.js'

export function createDockerPlugin(options: ProjectOptions): Plugin {
  const { projectName, extras } = options
  const hasPrisma = extras.includes('prisma')

  const dockerComposeContent = `services:
  app:
    build: .
    ports:
      - "\${PORT}:3000"
    env_file:
      - .env
    environment:
      PORT: "3000"
${hasPrisma ? `      DATABASE_URL: postgresql://user:password@postgres:5432/mydb
    depends_on:
      postgres:
        condition: service_healthy` : ''}

${hasPrisma ? `  postgres:
    image: postgres:15
    restart: always
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
      POSTGRES_DB: mydb
    ports:
      - "127.0.0.1:5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U user -d mydb"]
      interval: 5s
      timeout: 5s
      retries: 10
    volumes:
      - postgres_data:/var/lib/postgresql/data` : ''}

${hasPrisma ? `volumes:
  postgres_data:` : ''}
`

  const dockerfileContent = `FROM node:22-bookworm

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
${hasPrisma ? 'RUN npm run db:generate' : ''}

${options.useTypescript ? 'RUN npm run build\nCMD ["node", "dist/index.js"]' : 'CMD ["node", "src/index.js"]'}
`

  const dockerignoreContent = `node_modules
dist
.env
generated
`

  return {
    name: 'docker',
    dependencies: [],
    devDependencies: [],
    files: [
      {
        path: `${projectName}/docker-compose.yml`,
        content: dockerComposeContent,
      },
      {
        path: `${projectName}/Dockerfile`,
        content: dockerfileContent,
      },
      {
        path: `${projectName}/.dockerignore`,
        content: dockerignoreContent,
      },
    ],
    envVars: {},
    packageScripts: {},
  }
}
