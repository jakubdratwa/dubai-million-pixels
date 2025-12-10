import { FieldCoordinates } from "@/types"
import * as turf from "@turf/turf"

export interface GridCell {
  id: number
  row: number
  col: number
  bounds: FieldCoordinates
  isInside: boolean
}

/**
 * Generate a grid of fields within Dubai boundaries
 * @param boundary GeoJSON polygon of Dubai
 * @param gridSize Number of cells per side (100 for 10K cells)
 * @returns Array of field cells
 */
export function generateFieldGrid(
  boundary: GeoJSON.Feature<GeoJSON.Polygon>,
  gridSize: number = 100
): GridCell[] {
  const cells: GridCell[] = []
  
  // Get bounding box of Dubai
  const bbox = turf.bbox(boundary)
  const [minLng, minLat, maxLng, maxLat] = bbox
  
  const lngStep = (maxLng - minLng) / gridSize
  const latStep = (maxLat - minLat) / gridSize
  
  let id = 1
  
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      const cellMinLng = minLng + col * lngStep
      const cellMaxLng = minLng + (col + 1) * lngStep
      const cellMinLat = minLat + row * latStep
      const cellMaxLat = minLat + (row + 1) * latStep
      
      const centerLng = (cellMinLng + cellMaxLng) / 2
      const centerLat = (cellMinLat + cellMaxLat) / 2
      
      // Check if center point is inside Dubai boundary
      const point = turf.point([centerLng, centerLat])
      const isInside = turf.booleanPointInPolygon(point, boundary)
      
      if (isInside) {
        cells.push({
          id: id++,
          row,
          col,
          bounds: {
            minLat: cellMinLat,
            maxLat: cellMaxLat,
            minLng: cellMinLng,
            maxLng: cellMaxLng,
            centerLat,
            centerLng,
          },
          isInside: true,
        })
      }
    }
  }
  
  return cells
}

/**
 * Get field ID from map coordinates
 */
export function getFieldIdFromCoordinates(
  lat: number,
  lng: number,
  fields: GridCell[]
): number | null {
  const field = fields.find(
    (f) =>
      f.isInside &&
      lat >= f.bounds.minLat &&
      lat <= f.bounds.maxLat &&
      lng >= f.bounds.minLng &&
      lng <= f.bounds.maxLng
  )
  
  return field ? field.id : null
}

/**
 * Calculate viewport fields (only render visible fields)
 */
export function getVisibleFields(
  fields: GridCell[],
  bounds: { north: number; south: number; east: number; west: number }
): GridCell[] {
  return fields.filter(
    (field) =>
      field.bounds.maxLat >= bounds.south &&
      field.bounds.minLat <= bounds.north &&
      field.bounds.maxLng >= bounds.west &&
      field.bounds.minLng <= bounds.east
  )
}

