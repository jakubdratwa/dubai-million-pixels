import { PrismaClient } from '@prisma/client'
import { generateFieldGrid } from '../lib/map-utils'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // Load Dubai boundary
  const boundaryPath = path.join(process.cwd(), 'public', 'data', 'dubai-boundary-detailed.geojson')
  const boundaryData = JSON.parse(fs.readFileSync(boundaryPath, 'utf-8'))
  const dubaiBoundary = boundaryData.features[0]

  console.log('📍 Loaded Dubai boundary data with detailed coastline')

  // Generate field grid (100x100 = 10,000 fields)
  console.log('🗺️  Generating field grid...')
  const gridCells = generateFieldGrid(dubaiBoundary, 100)
  
  console.log(`✅ Generated ${gridCells.length} fields within Dubai boundaries`)

  // Clear existing fields
  console.log('🗑️  Clearing existing fields...')
  await prisma.field.deleteMany({})

  // Insert fields in batches (to avoid memory issues)
  const batchSize = 1000
  const batches = Math.ceil(gridCells.length / batchSize)

  console.log(`📦 Inserting fields in ${batches} batches...`)

  for (let i = 0; i < batches; i++) {
    const start = i * batchSize
    const end = Math.min(start + batchSize, gridCells.length)
    const batch = gridCells.slice(start, end)

    await prisma.field.createMany({
      data: batch.map((cell) => ({
        id: cell.id,
        coordinates: cell.bounds,
        ownerId: null,
        customName: null,
        websiteLink: null,
        description: null,
        imageUrl: null,
      })),
      skipDuplicates: true,
    })

    console.log(`  ✓ Batch ${i + 1}/${batches} inserted (${end} / ${gridCells.length} fields)`)
  }

  console.log(`🎉 Seed completed! Total fields: ${gridCells.length}`)

  // Save fields coordinates to JSON for fast loading
  console.log('💾 Saving fields to JSON file...')
  const fieldsData = gridCells.map(cell => ({
    id: cell.id,
    row: cell.row,
    col: cell.col,
    coordinates: cell.bounds
  }))
  
  const outputPath = path.join(process.cwd(), 'public', 'data', 'fields.json')
  fs.writeFileSync(outputPath, JSON.stringify(fieldsData))
  console.log(`✅ Saved ${fieldsData.length} fields to ${outputPath}`)
}

main()
  .catch((e) => {
    console.error('❌ Error during seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

