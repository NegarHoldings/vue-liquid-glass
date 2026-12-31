// What the Svelte pages show of the Svelte kit (github.com/NegarHoldings/svelte-liquid-glass): its examples,
// live and as text, its source for the registry, and its package. Read from the folder beside this one, or
// from SVELTE_KIT; where there is none, from the release this site was made for.
//   .svelte-docs/      read by the site and by scripts/docs.mjs
//   public/svelte/     served
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'

const RELEASE = 'v4.0.10'
const REPO = 'https://github.com/NegarHoldings/svelte-liquid-glass.git'
const run = (command, args, cwd) => execFileSync(command, args, { cwd, stdio: ['ignore', 'pipe', 'inherit'], encoding: 'utf8' })

let kit = resolve(process.env.SVELTE_KIT ?? '../svelte-liquid-glass')
if (!existsSync(join(kit, 'package.json'))) {
  // Not in node_modules: TypeScript writes no types for a package in there.
  kit = resolve('.svelte-source/' + RELEASE)
  if (!existsSync(kit)) {
    run('git', ['clone', '--quiet', '--depth', '1', '--branch', RELEASE, REPO, kit + '.new'])
    run('npm', ['ci', '--no-fund', '--no-audit'], kit + '.new')
    renameSync(kit + '.new', kit)
  }
}
const { name, version, dependencies } = JSON.parse(readFileSync(join(kit, 'package.json'), 'utf8'))
const meta = '.svelte-docs/meta.json'
const archive = `public/svelte/${name}-${version}.tgz`

// Every file that makes a difference, so nothing is built again for nothing.
const hash = createHash('sha256')
for (const folder of ['src', 'scripts']) for (const file of readdirSync(join(kit, folder), { recursive: true, withFileTypes: true }).filter(entry => entry.isFile()).map(entry => join(entry.parentPath, entry.name)).sort()) hash.update(file.slice(kit.length)).update(readFileSync(file))
const kitHash = hash.update(readFileSync(join(kit, 'package.json'))).update(readFileSync('scripts/svelte.mjs')).digest('hex').slice(0, 10)
if (existsSync(meta) && existsSync(archive) && JSON.parse(readFileSync(meta, 'utf8')).hash === kitHash) {
  console.log('The Svelte kit has not changed.')
  process.exit()
}

run('npm', ['run', 'docs', '--silent'], kit)
run('npm', ['run', 'package', '--silent'], kit)
// Written over what is there, so a running preview never misses a file. What the kit no longer has goes afterwards.
for (const folder of ['.svelte-docs', 'public/svelte/kit']) mkdirSync(folder, { recursive: true })
cpSync(join(kit, 'docs-build/client'), 'public/svelte/kit/' + kitHash, { recursive: true })
cpSync(join(kit, 'docs-build/html.json'), '.svelte-docs/html.json')
cpSync(join(kit, 'src/lib/liquid-glass'), '.svelte-docs/lib', { recursive: true })
for (const file of readdirSync('.svelte-docs/lib', { recursive: true })) if (!existsSync(join(kit, 'src/lib/liquid-glass', file))) rmSync(join('.svelte-docs/lib', file), { recursive: true, force: true })
cpSync(join(kit, 'LICENSE'), '.svelte-docs/LICENSE')
run('npm', ['pack', '--ignore-scripts', '--silent', '--pack-destination', resolve('public/svelte')], kit)
if (!existsSync(archive)) throw new Error('No package at ' + archive)

// The examples as you would write them: the kit where the CLI puts it, and without the grid that stands behind them here.
const demos = {}
const folder = join(kit, 'src/docs/demos')
for (const file of readdirSync(folder)) {
  const source = readFileSync(join(folder, file), 'utf8')
    .replace(/^ *import Grid from .*\n/m, '')
    .replace(/^ *(?:<div class="absolute inset-0 -z-10[^>]*>)?<Grid [^>]*\/>(?:<\/div>)?\n/m, '')
    .replace(/'\.\.\/\.\.\/lib\/liquid-glass\/([^']+)'/g, (_, name) => `'#lib/components/liquid-glass/${name}${existsSync(join(kit, 'src/lib/liquid-glass', name)) ? '' : '.ts'}'`)
  if (/Grid (?:from|rows)|\.\.\//.test(source)) throw new Error(file + ' still leans on the docs.')
  demos[basename(file, '.svelte')] = source.trimEnd()
}
writeFileSync('.svelte-docs/demos.json', JSON.stringify(demos))
writeFileSync(meta, JSON.stringify({ hash: kitHash, name, version, dependencies }))
for (const old of readdirSync('public/svelte/kit')) if (old !== kitHash) rmSync('public/svelte/kit/' + old, { recursive: true })
for (const old of readdirSync('public/svelte')) if (old.endsWith('.tgz') && old !== basename(archive)) rmSync('public/svelte/' + old)
console.log(`Took ${name} ${version}: ${Object.keys(demos).length} examples and its package.`)
