/**
 * Backup script for owned fields before database regeneration
 * Usage: node scripts/backup-owned-fields.js
 */

const { PrismaClient } = require('@prisma/client')
const fs = require('fs')
const path = require('path')

const prisma = new PrismaClient()

async function backupOwnedFields() {
  try {
    console.log('🔍 Checking for owned fields...')
    
    // Get all owned fields
    const ownedFields = await prisma.field.findMany({
      where: {
        ownerId: { not: null }
      },
      include: {
        owner: {
          select: {
            id: true,
            email: true
          }
        }
      }
    })
    
    if (ownedFields.length === 0) {
      console.log('✅ No owned fields found - safe to regenerate database!')
      return
    }
    
    console.log(`⚠️  Found ${ownedFields.length} owned fields!`)
    
    // Create backup
    const backup = {
      timestamp: new Date().toISOString(),
      count: ownedFields.length,
      fields: ownedFields.map(field => ({
        id: field.id,
        ownerId: field.ownerId,
        ownerEmail: field.owner?.email,
        customName: field.customName,
        websiteLink: field.websiteLink,
        description: field.description,
        imageUrl: field.imageUrl,
        coordinates: field.coordinates
      }))
    }
    
    const backupPath = path.join(
      process.cwd(), 
      'public', 
      'data', 
      `owned-fields-backup-${Date.now()}.json`
    )
    
    fs.writeFileSync(backupPath, JSON.stringify(backup, null, 2))
    console.log(`✅ Backup saved to: ${backupPath}`)
    console.log(`\n⚠️  WARNING: Running db:seed will DELETE these ${ownedFields.length} owned fields!`)
    console.log('   Make sure to save this backup file!')
    
  } catch (error) {
    console.error('❌ Error creating backup:', error)
  } finally {
    await prisma.$disconnect()
  }
}

backupOwnedFields()

