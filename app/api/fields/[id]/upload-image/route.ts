import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/simple-auth"
import { prisma } from "@/lib/db"
import { writeFile, mkdir } from "fs/promises"
import path from "path"

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const fieldId = parseInt(params.id)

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

    const formData = await req.formData()
    const file = formData.get("image") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Only JPG, PNG, and WebP are allowed" },
        { status: 400 }
      )
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File too large. Maximum size is 5MB" },
        { status: 400 }
      )
    }

    // Create uploads directory if it doesn't exist
    const uploadsDir = path.join(process.cwd(), "public", "uploads")
    try {
      await mkdir(uploadsDir, { recursive: true })
    } catch (error) {
      // Directory might already exist
    }

    // Generate unique filename
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const filename = `field-${fieldId}-${Date.now()}${path.extname(file.name)}`
    const filepath = path.join(uploadsDir, filename)

    // Save file
    await writeFile(filepath, buffer)

    const imageUrl = `/uploads/${filename}`

    // Update field with image URL
    const updatedField = await prisma.field.update({
      where: { id: fieldId },
      data: { imageUrl },
    })

    return NextResponse.json({
      success: true,
      imageUrl,
      field: updatedField,
    })
  } catch (error) {
    console.error("Error uploading image:", error)
    return NextResponse.json(
      { error: "Failed to upload image" },
      { status: 500 }
    )
  }
}

