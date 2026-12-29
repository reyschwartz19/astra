import type { Plugin, ProjectOptions } from '../types.js'

export function createCiPlugin(options: ProjectOptions): Plugin {
  const { projectName, useTypescript, extras } = options
  const hasPrisma = extras.includes('prisma')

  const ciContent = `name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      ${hasPrisma ? `- name: Generate Prisma client
        run: npm run db:generate` : ''}

      ${useTypescript ? `- name: Build
        run: npm run build` : `- name: Check JavaScript
        run: node --check src/index.js`}
`

  return {
    name: 'ci',
    dependencies: [],
    devDependencies: [],
    files: [
      {
        path: `${projectName}/.github/workflows/ci.yml`,
        content: ciContent,
      },
    ],
    envVars: {},
    packageScripts: {},
  }
}
