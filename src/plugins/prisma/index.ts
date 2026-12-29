import type { Plugin, ProjectOptions } from '../types.js'

export const createPrismaPlugin = (options: ProjectOptions): Plugin => {
    const { projectName, useTypescript } = options
    const schemaContent = `generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
}
`

    const prismaConfigContent = `import 'dotenv/config'
import { defineConfig } from 'prisma/config'

export default defineConfig({
  schema: 'prisma/schema.prisma',
  datasource: {
    url: process.env.DATABASE_URL
  }
})
`

    const prismaClientContent = useTypescript
  ? `import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

export default prisma
`
  : `require('dotenv/config')
const { PrismaClient } = require('@prisma/client')
const { PrismaPg } = require('@prisma/adapter-pg')

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

module.exports = prisma
`

    return {
        name: 'prisma',
        dependencies: ['@prisma/client@7', '@prisma/adapter-pg@7', 'pg'],
        devDependencies: ['prisma@7'],
        files: [
            {
                path: `${projectName}/prisma/schema.prisma`,
                content: schemaContent
            },
            {
                path: `${projectName}/prisma.config.ts`,
                content: prismaConfigContent
            },
            {
                path: `${projectName}/src/lib/prisma.${useTypescript ? 'ts' : 'js'}`,
                content: prismaClientContent
            }
        ],
        envVars: {
            DATABASE_URL: 'postgresql://user:password@localhost:5432/mydb'
        },
        packageScripts: {
            'db:generate': 'prisma generate',
            'db:migrate': 'prisma migrate dev',
            'db:studio': 'prisma studio'
        }
    }
}
