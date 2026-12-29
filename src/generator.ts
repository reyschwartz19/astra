import * as clack from '@clack/prompts'
import path from 'path'
import { execa } from 'execa'
import type { ProjectOptions } from './plugins/types.js'
import { createBasePlugin } from './plugins/base/index.js'
import { createPrismaPlugin } from './plugins/prisma/index.js'
import { createDockerPlugin } from './plugins/docker/index.js'
import { createCiPlugin } from './plugins/ci/index.js'
import { createFile, createFolder, validateProjectName } from './utils/files.js'
import { installPackages } from './utils/packages.js'
import { writeEnvFile } from './utils/env.js'

export async function generateProject(options: ProjectOptions) {
  if (options.language === 'node') {
    await generateNodeProject(options)
  } else {
    clack.outro('This language is coming soon. Want to contribute? github.com/reyschwartz19/astra')
    process.exit(0)
  }
}

async function generateNodeProject(options: ProjectOptions) {
  const { projectName, extras } = options
  const error = validateProjectName(projectName)
  if (error) throw new Error(error)

  const [major, minor] = process.versions.node.split('.').map(Number)
  const supportsPrisma = major >= 24 || (major === 22 && minor >= 12) || (major === 20 && minor >= 19)
  if (extras.includes('prisma') && !supportsPrisma) {
    throw new Error('Prisma requires Node.js 20.19+, 22.12+ or 24+. Try Node.js 24.')
  }

  const projectPath = path.join(process.cwd(), projectName)

  const spinner = clack.spinner()

  const plugins = [
    createBasePlugin(options),
    ...(extras.includes('prisma') ? [createPrismaPlugin(options)] : []),
    ...(extras.includes('docker') ? [createDockerPlugin(options)] : []),
    ...(extras.includes('ci') ? [createCiPlugin(options)] : []),
  ]

  const dependencies = plugins.flatMap(p => p.dependencies)
  const devDependencies = plugins.flatMap(p => p.devDependencies)
  const envVars = plugins.reduce((acc, p) => ({ ...acc, ...p.envVars }), {} as Record<string, string>)
  const packageScripts = plugins.reduce((acc, p) => ({ ...acc, ...p.packageScripts }), {} as Record<string, string>)
  const files = plugins.flatMap(p => p.files)

  spinner.start('Initialising project...')
  try {
    await createFolder(projectPath)
    const packageJson = {
      name: projectName,
      version: '1.0.0',
      private: true,
      type: 'commonjs',
      scripts: packageScripts
    }
    await createFile(path.join(projectPath, 'package.json'), JSON.stringify(packageJson, null, 2))
    spinner.stop('Project initialised!')

    spinner.start('Creating files...')
    for (const file of files) {
      await createFile(file.path, file.content)
    }
    await writeGitignore(projectPath)
    await writeEnvFile(projectPath, envVars)
    spinner.stop('Files created!')

    spinner.start('Installing dependencies...')
    await installPackages(dependencies, projectPath)
    await installPackages(devDependencies, projectPath, true)
    spinner.stop('Dependencies installed!')

    if (extras.includes('prisma')) {
      spinner.start('Generating Prisma client...')
      await execa('npm', ['run', 'db:generate'], { cwd: projectPath })
      spinner.stop('Prisma client generated!')
    }
  } catch (err) {
    spinner.stop('Failed.')
    if ((err as NodeJS.ErrnoException).code === 'EEXIST') {
      throw new Error(`${projectName} already exists. Choose a new project name.`)
    }
    throw err
  }

  clack.outro(`Your project is ready! cd ${projectName} and npm run dev to start.`)
}

async function writeGitignore(projectPath: string) {
  await createFile(
    path.join(projectPath, '.gitignore'),
    `node_modules\ndist\n.env\ngenerated\n`
  )
}
