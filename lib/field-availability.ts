/**
 * Utilities for determining field availability based on border fields
 */

// Border fields IDs (fields at the edge of Dubai)
const BORDER_FIELD_IDS = new Set([774,874,875,974,975,1073,1074,1075,1171,1173,1176,1271,1273,1276,1371,1372,1376,1470,1471,1473,1476,1570,1572,1573,1574,1576,1670,1672,1674,1676,1677,1678,1679,1770,1772,1773,1780,1866,1867,1869,1870,1880,1964,1965,1966,1967,1968,1969,1980,2063,2064,2065,2066,2067,2068,2069,2078,2079,2080,2163,2164,2165,2166,2167,2168,2169,2178,2179,2263,2264,2265,2266,2267,2268,2269,2278,2279,2280,2363,2364,2365,2366,2381,2463,2464,2481,2482,2563,2582,2659,2660,2663,2682,2683,2758,2760,2763,2783,2858,2860,2861,2862,2884,2959,2960,2961,2984,3057,3058,3059,3084,3085,3157,3185,3257,3286,3341,3342,3343,3344,3356,3357,3386,3387,3440,3441,3445,3455,3487,3539,3540,3546,3554,3588,3639,3646,3651,3652,3653,3688,3739,3746,3751,3789,3838,3846,3850,3889,3938,3946,3949,3950,3990,4038,4045,4047,4048,4049,4091,4117,4118,4119,4120,4121,4138,4139,4145,4146,4147,4191,4216,4222,4223,4239,4292,4315,4323,4339,4340,4341,4393,4415,4424,4441,4493,4514,4524,4541,4594,4614,4624,4638,4639,4640,4641,4694,4714,4724,4725,4737,4795,4814,4824,4825,4835,4836,4895,4896,4914,4924,4925,4934,4996,5014,5024,5026,5027,5028,5029,5033,5096,5097,5114,5123,5124,5126,5129,5130,5131,5132,5197,5215,5223,5226,5297,5316,5323,5324,5325,5326,5397,5412,5413,5414,5415,5416,5417,5496,5497,5510,5511,5595,5596,5606,5607,5608,5609,5694,5695,5705,5706,5792,5793,5804,5890,5891,5904,5988,5989,6004,6005,6085,6086,6087,6105,6106,6183,6184,6206,6281,6282,6306,6378,6379,6380,6406,6476,6477,6506,6559,6560,6561,6572,6573,6574,6575,6607,6658,6662,6663,6668,6669,6670,6671,6707,6756,6757,6764,6765,6766,6767,6808,6855,6856,6908,6953,6954,7009,7051,7052,7109,7149,7150,7210,7248,7310,7347,7411,7446,7511,7545,7612,7645,7712,7744,7813,7843,7913,7943,8014,8042,8114,8115,8141,8215,8241,8316,8340,8416,8439,8440,8516,8538,8539,8616,8638,8716,8737,8738,8816,8836,8837,8916,8936,9016,9035,9116,9133,9134,9217,9230,9231,9232,9233,9317,9328,9329,9417,9427,9428,9517,9518,9519,9520,9521,9522,9523,9524,9525,9526])

/**
 * Determine if a field is inside Dubai (available for purchase)
 * Uses flood fill algorithm starting from known inside fields
 */
export function calculateAvailableFields(allFields: Array<{ id: number; row: number; col: number }>): Set<number> {
  // Create a map for quick lookup
  const fieldMap = new Map<string, number>() // key: "row,col" -> value: id
  const idToField = new Map<number, { id: number; row: number; col: number }>()
  
  allFields.forEach(field => {
    fieldMap.set(`${field.row},${field.col}`, field.id)
    idToField.set(field.id, field)
  })

  // Find a field that's definitely inside (not a border field)
  // We'll take a field with ID around the middle that's not a border field
  let seedField: { id: number; row: number; col: number } | undefined
  for (const field of allFields) {
    if (!BORDER_FIELD_IDS.has(field.id) && field.id > 3000 && field.id < 7000) {
      // Check if it has neighbors on all sides (definitely inside)
      const hasAllNeighbors = [
        [-1, 0], [1, 0], [0, -1], [0, 1]
      ].every(([dr, dc]) => 
        fieldMap.has(`${field.row + dr},${field.col + dc}`)
      )
      
      if (hasAllNeighbors) {
        seedField = field
        break
      }
    }
  }

  if (!seedField) {
    console.error('Could not find seed field for flood fill')
    // Fallback: all fields are available
    return new Set(allFields.map(f => f.id))
  }

  // Flood fill from seed field to find all inside fields
  const insideFields = new Set<number>()
  const queue = [seedField]
  const visited = new Set<number>()

  while (queue.length > 0) {
    const current = queue.shift()!
    
    if (visited.has(current.id)) continue
    visited.add(current.id)
    insideFields.add(current.id)

    // Check 4 neighbors (not diagonals for more accurate fill)
    const neighbors = [
      [current.row - 1, current.col],
      [current.row + 1, current.col],
      [current.row, current.col - 1],
      [current.row, current.col + 1]
    ]

    for (const [nRow, nCol] of neighbors) {
      const neighborId = fieldMap.get(`${nRow},${nCol}`)
      if (neighborId && !visited.has(neighborId) && !BORDER_FIELD_IDS.has(neighborId)) {
        const neighborField = idToField.get(neighborId)
        if (neighborField) {
          queue.push(neighborField)
        }
      }
    }
  }

  // Add border fields to inside fields
  BORDER_FIELD_IDS.forEach(id => {
    if (idToField.has(id)) {
      insideFields.add(id)
    }
  })

  console.log(`✅ Calculated availability: ${insideFields.size} fields inside (available), ${allFields.length - insideFields.size} outside`)

  return insideFields
}

/**
 * Check if a specific field is available for purchase
 */
export function isFieldAvailable(fieldId: number, availableFields: Set<number>): boolean {
  return availableFields.has(fieldId)
}

/**
 * Check if a field is a border field
 */
export function isBorderField(fieldId: number): boolean {
  return BORDER_FIELD_IDS.has(fieldId)
}

