import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/simple-auth"
import { prisma } from "@/lib/db"
import { z } from "zod"

const updateFieldSchema = z.object({
  customName: z.string().max(100).optional(),
  websiteLink: z.string().url().optional().or(z.literal("")),
  description: z.string().max(100).optional(),
  imageUrl: z.string().url().optional().or(z.literal("")),
})

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const fieldId = parseInt(params.id)

    const field = await prisma.field.findUnique({
      where: { id: fieldId },
      include: {
        owner: {
          select: {
            email: true,
          },
        },
      },
    })

    if (!field) {
      return NextResponse.json({ error: "Field not found" }, { status: 404 })
    }

    return NextResponse.json(field)
  } catch (error) {
    console.error("Error fetching field:", error)
    return NextResponse.json(
      { error: "Failed to fetch field" },
      { status: 500 }
    )
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const fieldId = parseInt(params.id)
    const body = await req.json()

    // Validate input
    const validatedData = updateFieldSchema.parse(body)

    // Check if user owns this field
    const field = await prisma.field.findUnique({
      where: { id: fieldId },
    })

    if (!field) {
      return NextResponse.json({ error: "Field not found" }, { status: 404 })
    }

    if (field.ownerId !== user.id) {
      return NextResponse.json(
        { error: "You don't own this field" },
        { status: 403 }
      )
    }

    // Update field
    const updatedField = await prisma.field.update({
      where: { id: fieldId },
      data: {
        customName: validatedData.customName,
        websiteLink: validatedData.websiteLink || null,
        description: validatedData.description,
        imageUrl: validatedData.imageUrl || null,
      },
    })

    return NextResponse.json(updatedField)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error("Error updating field:", error)
    return NextResponse.json(
      { error: "Failed to update field" },
      { status: 500 }
    )
  }
}

