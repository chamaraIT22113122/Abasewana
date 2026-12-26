import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const TARGET_DIRS = [
  'public/images/villa1',
  'public/images/villa2',
]

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true })
  const files = []
  for (const e of entries) {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) {
      files.push(...(await walk(full)))
    } else if (/\.(jpe?g|png|webp)$/i.test(e.name)) {
      files.push(full)
    }
  }
  return files
}

async function enhanceColorOnly(filePath) {
  const buffer = await fs.readFile(filePath)
  // Pure photographic color & exposure polish — zero added/removed objects
  const enhanced = await sharp(buffer)
    .rotate()
    .resize({ width: 1600, withoutEnlargement: true })
    .normalize({ lower: 1, upper: 99 })
    .gamma(1.04)
    .modulate({
      brightness: 1.04,
      saturation: 1.18,
    })
    .sharpen({ sigma: 0.9, m1: 0.7, m2: 0.3 })
    .jpeg({ quality: 92, progressive: true, mozjpeg: true })
    .toBuffer()

  await fs.writeFile(filePath, enhanced)
}

async function main() {
  let count = 0
  for (const dir of TARGET_DIRS) {
    const files = await walk(dir)
    for (const f of files) {
      await enhanceColorOnly(f)
      count++
    }
  }
  console.log(`Color-enhanced ${count} original villa & room photos (zero added objects).`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
