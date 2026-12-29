import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { execa } from 'execa'
import { generateProject } from '../dist/generator.js'

test('generate Express projects in a temporary folder', async t => {
  const cwd = process.cwd()
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'astra-'))
  process.chdir(temp)
  t.after(async () => {
    process.chdir(cwd)
    await fs.rm(temp, { recursive: true, force: true })
  })

  const options = {
    language: 'node',
    framework: 'express',
    projectName: 'my-app',
    useTypescript: false,
    extras: []
  }

  await t.test('reject unsafe names and existing folders', async () => {
    await assert.rejects(generateProject({ ...options, projectName: '../other' }), /lowercase/)
    await fs.mkdir('existing')
    await assert.rejects(generateProject({ ...options, projectName: 'existing' }), /already exists/)
    assert.deepEqual(await fs.readdir('existing'), [])
  })

  await t.test('JavaScript with no extras', async () => {
    await generateProject(options)
    await execa('node', ['--check', 'my-app/src/index.js'])
    const pkg = JSON.parse(await fs.readFile('my-app/package.json', 'utf8'))
    assert.equal(pkg.scripts.start, 'node src/index.js')
    assert.equal(pkg.scripts['db:generate'], undefined)
  })

  await t.test('TypeScript with Prisma, Docker and CI', async () => {
    await generateProject({
      ...options,
      projectName: 'api',
      framework: 'express-ts',
      useTypescript: true,
      extras: ['prisma', 'docker', 'ci']
    })

    await execa('npm', ['run', 'build'], { cwd: 'api' })
    await execa('node', ['dist/lib/prisma.js'], { cwd: 'api' })
    const compose = await fs.readFile('api/docker-compose.yml', 'utf8')
    assert.match(compose, /@postgres:5432/)
    const ci = await fs.readFile('api/.github/workflows/ci.yml', 'utf8')
    assert.match(ci, /npm run db:generate/)
  })
})
