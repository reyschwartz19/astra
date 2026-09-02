#!/usr/bin/env node

const [major, minor] = process.versions.node.split('.').map(Number)
const supportsCli = major > 20 || (major === 20 && minor >= 12)

if (!supportsCli) {
  console.error(
    `create-astra requires Node.js 20.12 or newer (current: ${process.versions.node}).\n` +
    'Upgrade Node.js, then run npx create-astra again.'
  )
  process.exit(1)
}

async function main() {
  const [{ getProjectOptions }, { generateProject }] = await Promise.all([
    import('./prompts.js'),
    import('./generator.js'),
  ])
  const options = await getProjectOptions()
  await generateProject(options)
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
