import fs from 'fs/promises'
import path from 'path'

export function validateProjectName(value?: string) {
    if (!value) return 'Project name cannot be empty.'
    if (!/^[a-z0-9][a-z0-9._-]*$/.test(value) || value.length > 214) {
        return 'Start with a lowercase letter or number. Use only lowercase letters, numbers, dots, dashes and underscores.'
    }
    if (value === 'node_modules' || value === 'favicon.ico') {
        return 'This name is reserved. Choose another project name.'
    }
}

export async function createFolder(folderPath: string) {
    await fs.mkdir(folderPath)
}

export async function createFile(filePath: string, content: string) {
   const dir =  path.dirname(filePath)
   await fs.mkdir(dir, {recursive: true})
   await fs.writeFile(filePath, content, 'utf-8')
}