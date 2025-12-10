/**
 * Quick verification script to check fields.json structure
 */

const fs = require('fs')
const path = require('path')

try {
  const fieldsPath = path.join(process.cwd(), 'public', 'data', 'fields.json')
  const fields = JSON.parse(fs.readFileSync(fieldsPath, 'utf-8'))
  
  console.log('📊 Fields.json Stats:')
  console.log(`  Total fields: ${fields.length}`)
  
  const firstField = fields[0]
  console.log('\n📍 First field structure:')
  console.log(`  ID: ${firstField.id}`)
  console.log(`  Has row: ${firstField.row !== undefined}`)
  console.log(`  Has col: ${firstField.col !== undefined}`)
  console.log(`  Row: ${firstField.row}`)
  console.log(`  Col: ${firstField.col}`)
  
  const lastField = fields[fields.length - 1]
  console.log('\n📍 Last field:')
  console.log(`  ID: ${lastField.id}`)
  console.log(`  Row: ${lastField.row}`)
  console.log(`  Col: ${lastField.col}`)
  
  // Check if all fields have row/col
  const fieldsWithoutRowCol = fields.filter(f => f.row === undefined || f.col === undefined)
  console.log(`\n✅ Fields without row/col: ${fieldsWithoutRowCol.length}`)
  
  if (fieldsWithoutRowCol.length > 0) {
    console.log('❌ ERROR: Some fields are missing row/col data!')
    console.log('   You need to run: npm run db:seed')
  } else {
    console.log('✅ All fields have row/col data!')
  }
  
} catch (error) {
  console.error('❌ Error reading fields.json:', error.message)
}

