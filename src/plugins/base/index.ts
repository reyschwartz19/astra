import type { Plugin, ProjectOptions } from '../types.js'

export const createBasePlugin = (options: ProjectOptions): Plugin => {
  const { projectName, useTypescript } = options
  const ext = useTypescript ? 'ts' : 'js'
  const imports = useTypescript
    ? `import 'dotenv/config'
import express from 'express'`
    : `require('dotenv/config')
const express = require('express')`

  const srcEntry = `${imports}

const app = express()
const PORT = process.env.PORT || 3000

app.use(express.json())

app.get('/', (req, res) => {
  res.json({ message: 'Hello from ${projectName}!' })
})

app.listen(PORT, () => {
  console.log(\`Server running on port \${PORT}\`)
})
`

  return {
    name: 'base',
    dependencies: ['express@5', 'dotenv@17'],
    devDependencies: useTypescript
      ? ['typescript@6', 'tsx@4', '@types/node@22', '@types/express@5']
      : [],
    files: [
      {
        path: `${projectName}/src/index.${ext}`,
        content: srcEntry
      },
      ...(useTypescript ? [{
        path: `${projectName}/tsconfig.json`,
        content: JSON.stringify({
          compilerOptions: {
            target: 'es2020',
            module: 'NodeNext',
            rootDir: 'src',
            outDir: 'dist',
            strict: true,
            esModuleInterop: true,
            types: ['node']
          },
          include: ['src/**/*']
        }, null, 2)
      }] : []),
    ],
    envVars: {
      PORT: '3000',
      NODE_ENV: 'development',
    },
    packageScripts: useTypescript ? {
      dev: 'tsx src/index.ts',
      build: 'tsc',
      start: 'node dist/index.js',
    } : {
      dev: 'node src/index.js',
      start: 'node src/index.js',
    }
  }
}
