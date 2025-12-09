import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const sample = searchParams.get("sample")
    
    // For initial load, return only owned fields (much faster)
    // Empty fields will be rendered as gray by default
    if (sample === "fast") {
      const fields = await prisma.field.findMany({
        where: {
          ownerId: {
            not: null
          }
        },
        select: {
          id: true,
          ownerId: true,
          coordinates: true,
          customName: true,
          websiteLink: true,
          description: true,
          imageUrl: true,
          updatedAt: true,
        },
      })
      
      return NextResponse.json(fields)
    }
    
    // Full load - all fields
    const fields = await prisma.field.findMany({
      select: {
        id: true,
        ownerId: true,
        coordinates: true,
        customName: true,
        websiteLink: true,
        description: true,
        imageUrl: true,
        updatedAt: true,
      },
    })

    return NextResponse.json(fields)
  } catch (error) {
    console.error("Error fetching fields:", error)
    return NextResponse.json(
      { error: "Failed to fetch fields" },
      { status: 500 }
    )
  }
}

