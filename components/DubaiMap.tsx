"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { Field, FieldCoordinates } from "@/types"
import { useAuth } from "./SimpleAuthProvider"
import { PaymentModal } from "./PaymentModal"
import { FieldInfoModal } from "./FieldInfoModal"
import toast from "react-hot-toast"
import { ShoppingCart, X, ZoomIn, ZoomOut } from "lucide-react"

interface DubaiMapProps {}

function MapContent() {
  const { user } = useAuth()
  const [allFields, setAllFields] = useState<any[]>([]) // Wszystkie pola z współrzędnymi
  const [ownedFields, setOwnedFields] = useState<Field[]>([]) // Pola z właścicielami
  const [selectedFields, setSelectedFields] = useState<number[]>([])
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)
  const [selectedFieldForInfo, setSelectedFieldForInfo] = useState<Field | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [dubaiBoundary, setDubaiBoundary] = useState<any>(null)
  const [loadedImages, setLoadedImages] = useState<Map<string, HTMLImageElement>>(new Map())
  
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

  // Load Dubai boundary
  useEffect(() => {
    const loadBoundary = async () => {
      try {
        const response = await fetch("/data/dubai-boundary.geojson")
        const data = await response.json()
        setDubaiBoundary(data.features[0])
        console.log("Dubai boundary loaded")
      } catch (error) {
        console.error("Error loading boundary:", error)
      }
    }
    loadBoundary()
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
        console.log(`Loaded ${data.length} fields from JSON`)
        setAllFields(data)
        toast.success(`✅ Mapa załadowana! ${data.length.toLocaleString()} pól dostępnych.`, { duration: 3000 })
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
    // Toggle selection
    setSelectedFields((prev) => {
      if (prev.includes(fieldId)) {
        return prev.filter((id) => id !== fieldId)
      } else {
        if (prev.length >= 100000) {
          toast.error("Osiągnięto maksymalną liczbę wybranych pól (100,000)")
          return prev
        }
        return [...prev, fieldId]
      }
    })
  }, [])

  // Draw the map
  useEffect(() => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height

    // Clear canvas with white background
    ctx.fillStyle = "#ffffff"
    ctx.fillRect(0, 0, width, height)

    // Apply transformations
    ctx.save()
    ctx.translate(offset.x, offset.y)
    ctx.scale(scale, scale)

    // Draw Dubai boundary polygon (prawdziwy kształt)
    if (dubaiBoundary && dubaiBoundary.geometry) {
      const coords = dubaiBoundary.geometry.coordinates[0]
      
      ctx.fillStyle = "#f0fdf4" // Light green background for Dubai
      ctx.strokeStyle = "#000000"
      ctx.lineWidth = 3 / scale
      
      ctx.beginPath()
      coords.forEach((point: number[], index: number) => {
        const { x, y } = latLngToCanvas(point[1], point[0], width, height)
        if (index === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      })
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    } else {
      // Fallback - prostokąt
      ctx.fillStyle = "#f9fafb"
      ctx.fillRect(0, 0, width, height)
      ctx.strokeStyle = "#000000"
      ctx.lineWidth = 3 / scale
      ctx.strokeRect(0, 0, width, height)
    }

    // Draw visible grid (zawsze widoczna)
    ctx.strokeStyle = "#e5e7eb"
    ctx.lineWidth = 1 / scale
    
    // Siatka 100x100 (widoczne podział)
    const gridCountX = 100
    const gridCountY = 100
    const gridStepX = width / gridCountX
    const gridStepY = height / gridCountY
    
    for (let x = 0; x <= gridCountX; x++) {
      const xPos = x * gridStepX
      ctx.beginPath()
      ctx.moveTo(xPos, 0)
      ctx.lineTo(xPos, height)
      ctx.stroke()
    }
    for (let y = 0; y <= gridCountY; y++) {
      const yPos = y * gridStepY
      ctx.beginPath()
      ctx.moveTo(0, yPos)
      ctx.lineTo(width, yPos)
      ctx.stroke()
    }

    // Draw darker grid every 10 lines
    ctx.strokeStyle = "#9ca3af"
    ctx.lineWidth = 2 / scale
    for (let x = 0; x <= gridCountX; x += 10) {
      const xPos = x * gridStepX
      ctx.beginPath()
      ctx.moveTo(xPos, 0)
      ctx.lineTo(xPos, height)
      ctx.stroke()
    }
    for (let y = 0; y <= gridCountY; y += 10) {
      const yPos = y * gridStepY
      ctx.beginPath()
      ctx.moveTo(0, yPos)
      ctx.lineTo(width, yPos)
      ctx.stroke()
    }

    // Draw owned fields (tylko zajęte pola)
    ownedFields.forEach((field) => {
      const coords = field.coordinates as FieldCoordinates
      
      const topLeft = latLngToCanvas(coords.maxLat, coords.minLng, width, height)
      const bottomRight = latLngToCanvas(coords.minLat, coords.maxLng, width, height)
      
      const fieldWidth = bottomRight.x - topLeft.x
      const fieldHeight = bottomRight.y - topLeft.y

      // Jeśli pole ma obrazek, narysuj go
      if (field.imageUrl && loadedImages.has(field.imageUrl)) {
        const img = loadedImages.get(field.imageUrl)!
        try {
          ctx.save()
          ctx.drawImage(img, topLeft.x, topLeft.y, fieldWidth, fieldHeight)
          ctx.strokeStyle = "#10b981" // Green border  
          ctx.lineWidth = 2 / scale
          ctx.strokeRect(topLeft.x, topLeft.y, fieldWidth, fieldHeight)
          ctx.restore()
        } catch (e) {
          console.error(`Error drawing image for field #${field.id}:`, e)
          // Fallback to colored rectangle
          ctx.fillStyle = "#10b981"
          ctx.fillRect(topLeft.x, topLeft.y, fieldWidth, fieldHeight)
        }
      } else if (field.imageUrl) {
        // Image is loading or failed - show green temporarily
        ctx.fillStyle = "#10b981"
        ctx.strokeStyle = "#059669"
        ctx.lineWidth = 0.5 / scale
        ctx.fillRect(topLeft.x, topLeft.y, fieldWidth, fieldHeight)
        ctx.strokeRect(topLeft.x, topLeft.y, fieldWidth, fieldHeight)
      } else {
        // Zajęte pole bez obrazka (pomarańczowe)
        ctx.fillStyle = "#f59e0b"
        ctx.strokeStyle = "#d97706"
        ctx.lineWidth = 0.5 / scale
        ctx.fillRect(topLeft.x, topLeft.y, fieldWidth, fieldHeight)
        ctx.strokeRect(topLeft.x, topLeft.y, fieldWidth, fieldHeight)
      }
    })

    // Draw selected fields
    selectedFields.forEach((fieldId) => {
      const fieldData = allFields.find(f => f.id === fieldId)
      if (!fieldData) return
      
      const coords = fieldData.coordinates
      const topLeft = latLngToCanvas(coords.maxLat, coords.minLng, width, height)
      const bottomRight = latLngToCanvas(coords.minLat, coords.maxLng, width, height)
      
      const fieldWidth = bottomRight.x - topLeft.x
      const fieldHeight = bottomRight.y - topLeft.y
      
      ctx.fillStyle = "#3b82f6" // Blue for selected
      ctx.strokeStyle = "#2563eb"
      ctx.lineWidth = 0.5 / scale
      
      ctx.fillRect(topLeft.x, topLeft.y, fieldWidth, fieldHeight)
      ctx.strokeRect(topLeft.x, topLeft.y, fieldWidth, fieldHeight)
    })

    // Draw info text
    ctx.fillStyle = "#000000"
    ctx.font = `${20 / scale}px Arial`
    ctx.textAlign = "center"
    ctx.fillText("DUBAI - Kliknij aby wybrać pola", width / 2, 30 / scale)
    
    if (allFields.length > 0) {
      ctx.fillStyle = "#059669"
      ctx.font = `${16 / scale}px Arial`
      ctx.fillText(`${allFields.length.toLocaleString()} pól dostępnych`, width / 2, 55 / scale)
    }

    ctx.restore()
  }, [ownedFields, allFields, selectedFields, scale, offset, latLngToCanvas, dubaiBoundary, loadedImages])

  // Handle canvas click
  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || allFields.length === 0) return

    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    
    // Get click position relative to canvas (accounting for transformations)
    const canvasX = e.clientX - rect.left
    const canvasY = e.clientY - rect.top
    
    // Remove transformations to get actual position on the untransformed canvas
    const actualX = (canvasX - offset.x) / scale
    const actualY = (canvasY - offset.y) / scale

    console.log("Click at canvas:", canvasX, canvasY, "actual:", actualX, actualY, "scale:", scale, "offset:", offset)

    // Convert to lat/lng
    const { lat, lng } = canvasToLatLng(actualX, actualY, canvas.width, canvas.height)
    console.log("Converted to lat/lng:", lat, lng)

    // Find clicked field from all fields
    const clickedFieldData = allFields.find((field) => {
      const coords = field.coordinates
      return (
        lat >= coords.minLat &&
        lat <= coords.maxLat &&
        lng >= coords.minLng &&
        lng <= coords.maxLng
      )
    })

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
        className="w-full h-full cursor-move bg-gray-50"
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
            <div className="w-4 h-4 bg-gray-300 rounded"></div>
            <span className="text-gray-700">Wolne</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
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
