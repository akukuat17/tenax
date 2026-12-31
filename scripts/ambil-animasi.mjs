// Mengambil animasi 3D (model pria dan wanita) dari repo asalnya ke public/exercise-data.
// Jalankan sekali: npm run animasi
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO = 'https://github.com/cihataykas/talktofit-3d-exercises'
// Dikunci ke satu commit supaya hasilnya selalu sama.
const COMMIT = '8fc05f3660be8f147a9da154aa6e653af374ee83'
const target = fileURLToPath(new URL('../public/exercise-data', import.meta.url))
const temp = mkdtempSync(join(tmpdir(), 'tenax-animasi-'))
const git = (...args) => execFileSync('git', ['-C', temp, ...args], { stdio: 'inherit' })

console.log('Mengunduh animasi (sekitar 360 MB), tunggu sebentar...')
git('init', '-q')
git('remote', 'add', 'origin', REPO)
git('config', 'core.autocrlf', 'false')
git('sparse-checkout', 'set', '--no-cone', '/LICENSE', '/data/')
git('fetch', '-q', '--depth', '1', '--filter=blob:none', 'origin', COMMIT)
git('checkout', '-q', 'FETCH_HEAD')

const data = join(temp, 'data')
const clips = readdirSync(join(data, 'clips')).filter((name) => /-(male|female)\.bin$/.test(name))
const rigs = new Set()
const equipment = new Set()
for (const name of clips) {
  const bytes = readFileSync(join(data, 'clips', name))
  const header = JSON.parse(bytes.subarray(8, bytes.readUInt32LE(4)).toString().replace(/\0+$/, ''))
  rigs.add(header.rig)
  for (const item of [header.prop, header.stationary, ...(header.pieces ?? []).map((p) => p[0]), ...(header.rigid ?? [])]) {
    if (item) equipment.add(item)
  }
}

rmSync(target, { recursive: true, force: true })
const copy = (from, folder, name) => {
  mkdirSync(join(target, folder), { recursive: true })
  copyFileSync(from, join(target, folder, name))
}
for (const name of clips) copy(join(data, 'clips', name), 'clips', name)
for (const [folder, names] of [['rigs', rigs], ['equipment', equipment]]) {
  for (const name of names) for (const ext of ['json', 'bin']) copy(join(data, folder, `${name}.${ext}`), folder, `${name}.${ext}`)
}
copy(join(data, 'equipment', 'gym3d-LICENSE.txt'), 'equipment', 'gym3d-LICENSE.txt')
for (const sex of ['male', 'female']) copy(join(data, 'skins', `${sex}.jpg`), 'skins', `${sex}.jpg`)
copy(join(temp, 'LICENSE'), '.', 'LICENSE')
rmSync(temp, { recursive: true, force: true })
console.log(`Selesai: ${clips.length / 2} gerakan (pria dan wanita) di public/exercise-data`)
