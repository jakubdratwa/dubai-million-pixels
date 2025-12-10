/**
 * Script to identify border fields (fields at the edge of Dubai boundary)
 * These are the fields visible as blue in the user's screenshot
 */

import * as fs from 'fs'
import * as path from 'path'

interface FieldData {
  id: number
  row: number
  col: number
  coordinates: {
    minLat: number
    maxLat: number
    minLng: number
    maxLng: number
    centerLat: number
    centerLng: number
  }
}

async function findBorderFields() {
  console.log('🔍 Finding border fields...')
  
  // Load fields.json
  const fieldsPath = path.join(process.cwd(), 'public', 'data', 'fields.json')
  const fieldsData: FieldData[] = JSON.parse(fs.readFileSync(fieldsPath, 'utf-8'))
  
  console.log(`📍 Loaded ${fieldsData.length} fields`)
  
  // Create a map of existing fields by row/col for fast lookup
  const fieldMap = new Map<string, number>() // key: "row,col" -> value: id
  fieldsData.forEach(field => {
    fieldMap.set(`${field.row},${field.col}`, field.id)
  })
  
  // Find border fields - fields that have at least one missing neighbor
  const borderFields: number[] = []
  
  for (const field of fieldsData) {
    const { row, col, id } = field
    
    // Check all 8 neighbors
    const neighbors = [
      [row-1, col-1], [row-1, col], [row-1, col+1],
      [row, col-1],                 [row, col+1],
      [row+1, col-1], [row+1, col], [row+1, col+1]
    ]
    
    let hasMissingNeighbor = false
    for (const [nRow, nCol] of neighbors) {
      if (!fieldMap.has(`${nRow},${nCol}`)) {
        hasMissingNeighbor = true
        break
      }
    }
    
    if (hasMissingNeighbor) {
      borderFields.push(id)
    }
  }
  
  console.log(`🎯 Found ${borderFields.length} border fields`)
  
  // Save to file
  const outputPath = path.join(process.cwd(), 'public', 'data', 'border-fields.json')
  const output = {
    timestamp: new Date().toISOString(),
    count: borderFields.length,
    fields: borderFields.sort((a, b) => a - b)
  }
  
  fs.writeFileSync(outputPath, JSON.stringify(output, null, 2))
  console.log(`✅ Saved border fields to ${outputPath}`)
  console.log(`📊 Total: ${borderFields.length} fields`)
  
  return borderFields
}

// Run if called directly
if (require.main === module) {
  findBorderFields()
    .then(() => {
      console.log('✅ Done!')
      process.exit(0)
    })
    .catch(err => {
      console.error('❌ Error:', err)
      process.exit(1)
    })
}

export { findBorderFields }

