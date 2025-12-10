"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { Field, FieldCoordinates } from "@/types"
import { useAuth } from "./SimpleAuthProvider"
import { PaymentModal } from "./PaymentModal"
import { FieldInfoModal } from "./FieldInfoModal"
import { SelectionExport } from "./SelectionExport"
import { calculateAvailableFields, isBorderField } from "@/lib/field-availability"
import toast from "react-hot-toast"
import { ShoppingCart, X, ZoomIn, ZoomOut } from "lucide-react"

interface DubaiMapProps {}

function MapContent() {
  const { user } = useAuth()
  const [allFields, setAllFields] = useState<any[]>([]) // Wszystkie pola z współrzędnymi (wszystkie dostępne do kupienia)
  const [allFieldIds, setAllFieldIds] = useState<Set<number>>(new Set()) // Set of all field IDs for quick lookup
  const [ownedFields, setOwnedFields] = useState<Field[]>([]) // Pola z właścicielami
  const [selectedFields, setSelectedFields] = useState<number[]>([])
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)
  const [selectedFieldForInfo, setSelectedFieldForInfo] = useState<Field | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [dubaiBoundary, setDubaiBoundary] = useState<any>(null)
  const [dubaiFeatures, setDubaiFeatures] = useState<any[]>([])
  const [loadedImages, setLoadedImages] = useState<Map<string, HTMLImageElement>>(new Map())
  const [dubaiMapImage, setDubaiMapImage] = useState<HTMLImageElement | null>(null)
  
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })

  // Dubai bounds
  const DUBAI_BOUNDS = {
    minLat: 24.25,
    maxLat: 25.35,
    minLng: 54.79,
    maxLng: 56.00
  }

  // Load Dubai map image
  useEffect(() => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      setDubaiMapImage(img)
      console.log("Dubai map image loaded")
    }
    img.onerror = (e) => {
      console.error("Failed to load Dubai map image:", e)
    }
    img.src = "/dubai-map.png"
  }, [])

  // Load fields coordinates from JSON (fast!)
  useEffect(() => {
    const loadFieldCoordinates = async () => {
      try {
        console.log("Loading fields from JSON...")
        const response = await fetch("/data/fields.json")
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }
        const data = await response.json()
        console.log(`Loaded ${data.length} fields`)
        setAllFields(data)
        
        // Create a Set of all field IDs - these are all available to purchase
        const fieldIds = new Set(data.map((f: any) => f.id))
        setAllFieldIds(fieldIds)
        
        toast.success(`✅ Mapa załadowana! ${data.length.toLocaleString()} pól dostępnych do kupienia.`, { duration: 3000 })
      } catch (error) {
        console.error("Error loading fields:", error)
        toast.error("❌ Błąd ładowania mapy pól")
      }
    }
    
    loadFieldCoordinates()
  }, [])

  // Load owned fields info from API
  useEffect(() => {
    loadOwnedFields()
  }, [])

  const loadOwnedFields = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/fields?sample=fast")
      if (!response.ok) throw new Error("Failed to load fields")
      const data = await response.json()
      setOwnedFields(data)
      
      // Load images for fields that have them
      data.forEach((field: Field) => {
        if (field.imageUrl) {
          console.log(`Loading image for field #${field.id}:`, field.imageUrl)
          const img = new Image()
          img.crossOrigin = "anonymous"
          img.onload = () => {
            console.log(`✅ Image loaded for field #${field.id}`)
            setLoadedImages(prev => {
              const newMap = new Map(prev)
              newMap.set(field.imageUrl!, img)
              return newMap
            })
          }
          img.onerror = (e) => {
            console.error(`❌ Failed to load image for field #${field.id}:`, field.imageUrl, e)
          }
          img.src = field.imageUrl
        }
      })
      
      if (data.length > 0) {
        toast.info(`${data.length} pól jest już zajętych`)
      }
    } catch (error) {
      console.error("Error loading owned fields:", error)
    } finally {
      setIsLoading(false)
    }
  }

  // Convert lat/lng to canvas coordinates
  const latLngToCanvas = useCallback((lat: number, lng: number, width: number, height: number) => {
    const x = ((lng - DUBAI_BOUNDS.minLng) / (DUBAI_BOUNDS.maxLng - DUBAI_BOUNDS.minLng)) * width
    const y = ((DUBAI_BOUNDS.maxLat - lat) / (DUBAI_BOUNDS.maxLat - DUBAI_BOUNDS.minLat)) * height
    return { x, y }
  }, [])

  // Convert canvas coordinates to lat/lng
  const canvasToLatLng = useCallback((x: number, y: number, width: number, height: number) => {
    const lng = DUBAI_BOUNDS.minLng + (x / width) * (DUBAI_BOUNDS.maxLng - DUBAI_BOUNDS.minLng)
    const lat = DUBAI_BOUNDS.maxLat - (y / height) * (DUBAI_BOUNDS.maxLat - DUBAI_BOUNDS.minLat)
    return { lat, lng }
  }, [])

  // Handle field selection (defined before handleCanvasClick)
  const handleFieldClick = useCallback((fieldId: number) => {
    // Check if field exists in our data (all fields in allFieldIds are available)
    if (!allFieldIds.has(fieldId)) {
      toast.error("To pole nie istnieje w bazie danych")
      return
    }
    
    // Check if field is already owned
    const isOwned = ownedFields.some(f => f.id === fieldId)
    if (isOwned) {
      toast.error("To pole jest już zajęte")
      return
    }
    
    // Toggle selection
    setSelectedFields((prev) => {
      if (prev.includes(fieldId)) {
        return prev.filter((id) => id !== fieldId)
      } else {
        if (prev.length >= 10000) {
          toast.error("Osiągnięto maksymalną liczbę wybranych pól (10,000)")
          return prev
        }
        return [...prev, fieldId]
      }
    })
  }, [ownedFields, allFieldIds])

  // Draw the map
  useEffect(() => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height

    // Clear canvas
    ctx.fillStyle = "#ffffff"
    ctx.fillRect(0, 0, width, height)

    // Apply transformations
    ctx.save()
    ctx.translate(offset.x, offset.y)
    ctx.scale(scale, scale)

    // Draw Dubai map image as background (fit to canvas)
    if (dubaiMapImage) {
      ctx.drawImage(dubaiMapImage, 0, 0, width, height)
    } else {
      // Fallback - show loading message
      ctx.fillStyle = "#f0f0f0"
      ctx.fillRect(0, 0, width, height)
      ctx.fillStyle = "#000000"
      ctx.font = "24px sans-serif"
      ctx.textAlign = "center"
      ctx.fillText("Ładowanie mapy...", width / 2, height / 2)
    }

    // Draw grid - simple 100x100
    const gridSize = 100
    const cellWidth = width / gridSize
    const cellHeight = height / gridSize
    
    // FIRST: Draw entire grid as unavailable (gray)
    for (let row = 0; row < gridSize; row++) {
      for (let col = 0; col < gridSize; col++) {
        const x = col * cellWidth
        const y = row * cellHeight
        
        // Gray background for all grid cells (unavailable)
        ctx.fillStyle = "rgba(156, 163, 175, 0.08)" // gray-400 with very light opacity
        ctx.fillRect(x, y, cellWidth, cellHeight)
        
        // Very light grid lines
        ctx.strokeStyle = "rgba(0, 0, 0, 0.02)"
        ctx.lineWidth = 0.2 / scale
        ctx.strokeRect(x, y, cellWidth, cellHeight)
      }
    }
    
    // THEN: Draw available fields (from allFields) as blue
    allFields.forEach((field) => {
      const x = field.col * cellWidth
      const y = field.row * cellHeight
      
      const isOwned = ownedFields.some(f => f.id === field.id)
      const isSelected = selectedFields.includes(field.id)
      
      // Skip if owned or selected (they will be drawn later)
      if (isOwned || isSelected) return
      
      // Available fields - clear blue color
      ctx.fillStyle = "rgba(59, 130, 246, 0.25)" // blue with medium opacity
      ctx.fillRect(x, y, cellWidth, cellHeight)
      
      // Blue border for available fields
      ctx.strokeStyle = "rgba(59, 130, 246, 0.3)"
      ctx.lineWidth = 0.4 / scale
      ctx.strokeRect(x, y, cellWidth, cellHeight)
    })

    // Draw owned fields (tylko zajęte pola)
    ownedFields.forEach((field) => {
      const fieldData = allFields.find((f: any) => f.id === field.id)
      if (!fieldData) return
      
      const x = fieldData.col * cellWidth
      const y = fieldData.row * cellHeight
      const fieldWidth = cellWidth
      const fieldHeight = cellHeight

      // Jeśli pole ma obrazek, narysuj go
      if (field.imageUrl && loadedImages.has(field.imageUrl)) {
        const img = loadedImages.get(field.imageUrl)!
        try {
          ctx.save()
          ctx.drawImage(img, x, y, fieldWidth, fieldHeight)
          ctx.strokeStyle = "#10b981" // Green border  
          ctx.lineWidth = 2 / scale
          ctx.strokeRect(x, y, fieldWidth, fieldHeight)
          ctx.restore()
        } catch (e) {
          console.error(`Error drawing image for field #${field.id}:`, e)
          // Fallback to colored rectangle
          ctx.fillStyle = "#10b981"
          ctx.fillRect(x, y, fieldWidth, fieldHeight)
        }
      } else if (field.imageUrl) {
        // Image is loading or failed - show green temporarily
        ctx.fillStyle = "#10b981"
        ctx.strokeStyle = "#059669"
        ctx.lineWidth = 0.5 / scale
        ctx.fillRect(x, y, fieldWidth, fieldHeight)
        ctx.strokeRect(x, y, fieldWidth, fieldHeight)
      } else {
        // Zajęte pole bez obrazka (pomarańczowe)
        ctx.fillStyle = "rgba(245, 158, 11, 0.7)"
        ctx.strokeStyle = "#d97706"
        ctx.lineWidth = 1 / scale
        ctx.fillRect(x, y, fieldWidth, fieldHeight)
        ctx.strokeRect(x, y, fieldWidth, fieldHeight)
      }
    })

    // Draw selected fields
    selectedFields.forEach((fieldId) => {
      const fieldData = allFields.find((f: any) => f.id === fieldId)
      if (!fieldData) return
      
      const x = fieldData.col * cellWidth
      const y = fieldData.row * cellHeight
      
      ctx.fillStyle = "rgba(59, 130, 246, 0.6)" // Blue for selected with transparency
      ctx.strokeStyle = "#2563eb"
      ctx.lineWidth = 2 / scale
      
      ctx.fillRect(x, y, cellWidth, cellHeight)
      ctx.strokeRect(x, y, cellWidth, cellHeight)
    })

    // Draw info text
    ctx.fillStyle = "#000000"
    ctx.font = `${20 / scale}px Arial`
    ctx.textAlign = "center"
    ctx.fillText("DUBAI - Kliknij aby wybrać pola", width / 2, 30 / scale)
    
    if (allFields.length > 0) {
      ctx.fillStyle = "#2563eb" // blue-600
      ctx.font = `${16 / scale}px Arial`
      ctx.fillText(`${allFields.length.toLocaleString()} pól dostępnych do kupienia`, width / 2, 55 / scale)
    }

    ctx.restore()
  }, [ownedFields, allFields, selectedFields, scale, offset, latLngToCanvas, dubaiBoundary, loadedImages])

  // Handle canvas click
  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || allFields.length === 0) return

    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    
    // Get click position relative to canvas element (screen coordinates)
    const screenX = e.clientX - rect.left
    const screenY = e.clientY - rect.top
    
    // Convert screen coordinates to canvas internal coordinates
    // This accounts for the canvas being displayed at a different size than its internal resolution
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    
    const canvasX = screenX * scaleX
    const canvasY = screenY * scaleY
    
    // Remove transformations to get actual position on the untransformed canvas
    const actualX = (canvasX - offset.x) / scale
    const actualY = (canvasY - offset.y) / scale

    console.log("Click at screen:", screenX, screenY, "canvas:", canvasX, canvasY, "actual:", actualX, actualY, "scale:", scale, "offset:", offset)

    // Simple grid logic - 100x100
    const gridSize = 100
    const cellWidth = canvas.width / gridSize
    const cellHeight = canvas.height / gridSize
    
    const col = Math.floor(actualX / cellWidth)
    const row = Math.floor(actualY / cellHeight)
    
    console.log("Clicked cell:", row, col)
    
    // Find field by row/col
    const clickedFieldData = allFields.find((field: any) => field.row === row && field.col === col)

    if (clickedFieldData) {
      console.log("Clicked field:", clickedFieldData.id)
      // Check if it's owned
      const ownedField = ownedFields.find(f => f.id === clickedFieldData.id)
      
      if (ownedField) {
        // Show info for owned field
        setSelectedFieldForInfo(ownedField)
      } else {
        // Toggle selection for free field
        handleFieldClick(clickedFieldData.id)
      }
    } else {
      console.log("No field found at this position")
    }
  }, [allFields, ownedFields, scale, offset, canvasToLatLng, handleFieldClick])

  // Handle mouse drag
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true)
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y })
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return
    setOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    })
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? 0.9 : 1.1
    setScale(prev => Math.max(0.5, Math.min(5, prev * delta)))
  }

  const handlePurchase = () => {
    if (selectedFields.length === 0) {
      toast.error("Nie wybrano żadnych pól")
      return
    }

    if (!user) {
      toast.error("Musisz być zalogowany aby kupić pola")
      return
    }

    setIsPaymentModalOpen(true)
  }

  const handlePaymentSuccess = () => {
    const purchasedFields = [...selectedFields]
    setSelectedFields([])
    setIsPaymentModalOpen(false)
    loadOwnedFields() // Refresh owned fields
    
    toast.success("🎉 Zakup przebiegł pomyślnie!", { duration: 3000 })
    
    // Show message to edit fields
    setTimeout(() => {
      toast((t) => (
        <div className="flex flex-col gap-2">
          <p className="font-semibold">Gratulacje! Kupiłeś {purchasedFields.length} pól!</p>
          <p className="text-sm">Kliknij "Dashboard" aby dodać informacje do swoich pól.</p>
          <button
            onClick={() => {
              toast.dismiss(t.id)
              window.location.href = "/dashboard"
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm font-medium"
          >
            Przejdź do Dashboard
          </button>
        </div>
      ), { duration: 8000 })
    }, 2000)
  }

  // Set canvas size
  useEffect(() => {
    const updateCanvasSize = () => {
      if (!canvasRef.current || !containerRef.current) return
      const container = containerRef.current
      const width = container.clientWidth
      const height = container.clientHeight
      
      if (width > 0 && height > 0) {
        canvasRef.current.width = width
        canvasRef.current.height = height
        console.log(`Canvas size set to: ${width}x${height}`)
      }
    }
    
    updateCanvasSize()
    window.addEventListener('resize', updateCanvasSize)
    
    return () => window.removeEventListener('resize', updateCanvasSize)
  }, [])

  return (
    <div className="relative w-full h-full" ref={containerRef}>
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-move"
        style={{ backgroundColor: '#00bfff' }}
        onClick={handleCanvasClick}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      />

      {/* Zoom controls */}
      <div className="absolute top-4 left-4 z-[1000] bg-white rounded-lg shadow-lg p-2 flex flex-col gap-2">
        <button
          onClick={() => setScale(prev => Math.min(5, prev * 1.2))}
          className="p-2 hover:bg-gray-100 rounded"
          aria-label="Zoom in"
        >
          <ZoomIn className="h-5 w-5" />
        </button>
        <button
          onClick={() => setScale(prev => Math.max(0.5, prev / 1.2))}
          className="p-2 hover:bg-gray-100 rounded"
          aria-label="Zoom out"
        >
          <ZoomOut className="h-5 w-5" />
        </button>
      </div>

      {/* Selection Export Tool */}
      <SelectionExport
        selectedFields={selectedFields}
        allFields={allFields}
        onImport={(fields) => setSelectedFields(fields)}
      />

      {/* Selection info panel - Mobile optimized */}
      {selectedFields.length > 0 && !isPaymentModalOpen && (
        <div className="absolute bottom-4 left-4 right-4 sm:left-1/2 sm:right-auto sm:transform sm:-translate-x-1/2 z-[1000] bg-white p-4 rounded-lg shadow-lg max-w-md">
          <button
            onClick={() => setSelectedFields([])}
            className="absolute top-2 right-2 p-1 hover:bg-gray-100 rounded"
            aria-label="Zamknij"
          >
            <X className="h-4 w-4 text-gray-500" />
          </button>
          <div className="text-center pr-6">
            <div className="flex items-center justify-center gap-2 mb-2">
              <ShoppingCart className="h-5 w-5 text-blue-600" />
              <p className="text-sm font-semibold text-gray-700">Wybrane pola</p>
            </div>
            <p className="text-3xl font-bold text-gray-900">{selectedFields.length}</p>
            <p className="text-sm text-gray-600 mt-1">
              Cena: <span className="font-bold text-blue-600">${(selectedFields.length * 100).toLocaleString()}</span>
            </p>
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => setSelectedFields([])}
                className="flex-1 px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors font-medium"
              >
                Wyczyść
              </button>
              <button
                onClick={handlePurchase}
                className="flex-1 px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
              >
                Kup teraz
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-white bg-opacity-90 flex items-center justify-center z-[1000]">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
            <div className="text-xl text-gray-700">Ładowanie pól...</div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="absolute top-4 right-4 bg-white p-3 rounded-lg shadow-lg z-[1000] text-sm">
        <h4 className="font-semibold mb-2 text-gray-900">Legenda:</h4>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-500 opacity-40 rounded border border-blue-400"></div>
            <span className="text-gray-700">Dostępne do kupienia</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-gray-400 opacity-20 rounded border border-gray-300"></div>
            <span className="text-gray-700">Niedostępne</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-600 rounded"></div>
            <span className="text-gray-700">Wybrane</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-orange-500 rounded"></div>
            <span className="text-gray-700">Zajęte</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-gray-700">Z obrazkiem</span>
          </div>
        </div>
      </div>

      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        selectedFields={selectedFields}
        onSuccess={handlePaymentSuccess}
      />

      <FieldInfoModal
        field={selectedFieldForInfo}
        isOpen={!!selectedFieldForInfo}
        onClose={() => setSelectedFieldForInfo(null)}
      />
    </div>
  )
}

export default function DubaiMap(props: DubaiMapProps) {
  return <MapContent />
}
