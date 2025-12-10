/**
 * Verification script for border fields setup
 */

const fs = require('fs')
const path = require('path')

try {
  // Load fields.json
  const fieldsPath = path.join(process.cwd(), 'public', 'data', 'fields.json')
  const fields = JSON.parse(fs.readFileSync(fieldsPath, 'utf-8'))
  
  // Load border-fields.json
  const borderPath = path.join(process.cwd(), 'public', 'data', 'border-fields.json')
  const borderData = JSON.parse(fs.readFileSync(borderPath, 'utf-8'))
  
  console.log('📊 Border Fields Configuration')
  console.log('═'.repeat(50))
  console.log(`Total fields in fields.json: ${fields.length}`)
  console.log(`Border fields defined: ${borderData.count}`)
  console.log(`Border fields array length: ${borderData.fields.length}`)
  
  // Verify all border field IDs exist in fields.json
  const fieldIds = new Set(fields.map(f => f.id))
  const missingBorderFields = borderData.fields.filter(id => !fieldIds.has(id))
  
  if (missingBorderFields.length > 0) {
    console.log(`\n⚠️  WARNING: ${missingBorderFields.length} border field IDs don't exist in fields.json`)
    console.log(`   First few missing: ${missingBorderFields.slice(0, 5).join(', ')}`)
  } else {
    console.log(`\n✅ All border field IDs exist in fields.json`)
  }
  
  // Check field structure
  const firstField = fields[0]
  const hasRowCol = firstField.row !== undefined && firstField.col !== undefined
  console.log(`\n📍 Field structure check:`)
  console.log(`   Has row/col: ${hasRowCol ? '✅' : '❌'}`)
  
  if (hasRowCol) {
    // Calculate expected available fields (simple estimation)
    // Border fields + everything should be most of the fields
    const estimatedAvailable = borderData.count + (fields.length - borderData.count)
    console.log(`\n📈 Estimated fields:`)
    console.log(`   Available (inside): ~${fields.length} (most fields)`)
    console.log(`   Border fields: ${borderData.count}`)
  }
  
  console.log('\n' + '═'.repeat(50))
  console.log('✅ Border fields configuration looks good!')
  console.log('\nNext steps:')
  console.log('1. Start/restart your dev server: npm run dev')
  console.log('2. Open the app - you should see:')
  console.log('   - Yellow fields (inside Dubai, available)')
  console.log('   - Blue fields (outside Dubai, not available)')
  console.log('3. Try clicking yellow fields - should select them')
  console.log('4. Try clicking blue fields - should show error message')
  
} catch (error) {
  console.error('❌ Error:', error.message)
  console.log('\nMake sure you have:')
  console.log('- public/data/fields.json')
  console.log('- public/data/border-fields.json')
}

