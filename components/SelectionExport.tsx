"use client"

/**
 * Temporary component to help export and import field selections
 * Add this to DubaiMap to save/restore selections
 */

import { useState } from "react"
import { Download, Upload, Target } from "lucide-react"

interface SelectionExportProps {
  selectedFields: number[]
  allFields: any[] // Array with {id, row, col}
  onImport: (fields: number[]) => void
}

export function SelectionExport({ selectedFields, allFields, onImport }: SelectionExportProps) {
  const [importText, setImportText] = useState("")

  const findBorderFields = () => {
    console.log('🔍 Finding border fields...')
    
    // Create a map of existing fields by row/col for fast lookup
    const fieldMap = new Map<string, number>() // key: "row,col" -> value: id
    allFields.forEach(field => {
      fieldMap.set(`${field.row},${field.col}`, field.id)
    })
    
    // Find border fields - fields that have at least one missing neighbor
    const borderFields: number[] = []
    
    for (const field of allFields) {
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
    onImport(borderFields)
    alert(`✅ Selected ${borderFields.length} border fields!`)
  }

  const handleExport = () => {
    const data = JSON.stringify({
      timestamp: new Date().toISOString(),
      count: selectedFields.length,
      fields: selectedFields.sort((a, b) => a - b)
    }, null, 2)
    
    // Download as file
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `field-selection-${Date.now()}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    // Also copy to clipboard
    navigator.clipboard.writeText(data)
    alert(`✅ Exported ${selectedFields.length} fields!\nSaved to file AND copied to clipboard.`)
  }

  const handleImport = () => {
    try {
      const data = JSON.parse(importText)
      if (data.fields && Array.isArray(data.fields)) {
        onImport(data.fields)
        alert(`✅ Imported ${data.fields.length} fields!`)
        setImportText("")
      } else {
        alert("❌ Invalid format")
      }
    } catch (e) {
      alert("❌ Error parsing JSON")
    }
  }

  if (selectedFields.length === 0 && !importText) {
    return null
  }

  return (
    <div className="absolute top-20 left-4 z-[1000] bg-white rounded-lg shadow-lg p-4 max-w-xs">
      <h3 className="font-semibold mb-2 text-sm">Selection Tools</h3>
      
      <button
        onClick={findBorderFields}
        className="flex items-center gap-2 w-full px-3 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 text-sm mb-2"
      >
        <Target className="h-4 w-4" />
        Select Border Fields
      </button>
      
      {selectedFields.length > 0 && (
        <button
          onClick={handleExport}
          className="flex items-center gap-2 w-full px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm mb-2"
        >
          <Download className="h-4 w-4" />
          Export {selectedFields.length} fields
        </button>
      )}
      
      <div className="border-t pt-2 mt-2">
        <textarea
          placeholder="Paste exported JSON here..."
          value={importText}
          onChange={(e) => setImportText(e.target.value)}
          className="w-full p-2 border rounded text-xs font-mono mb-2"
          rows={4}
        />
        {importText && (
          <button
            onClick={handleImport}
            className="flex items-center gap-2 w-full px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
          >
            <Upload className="h-4 w-4" />
            Import selection
          </button>
        )}
      </div>
    </div>
  )
}

