import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/simple-auth"
import { prisma } from "@/lib/db"
import { z } from "zod"

const purchaseSchema = z.object({
  fieldIds: z.array(z.number()).min(1).max(1000000),
})

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json(
        { error: "Musisz być zalogowany" },
        { status: 401 }
      )
    }

    const body = await req.json()
    const { fieldIds } = purchaseSchema.parse(body)

    // Check if all fields are available
    const fields = await prisma.field.findMany({
      where: {
        id: { in: fieldIds },
      },
    })

    if (fields.length !== fieldIds.length) {
      return NextResponse.json(
        { error: "Niektóre pola nie istnieją" },
        { status: 400 }
      )
    }

    const unavailableFields = fields.filter((f) => f.ownerId !== null)
    if (unavailableFields.length > 0) {
      return NextResponse.json(
        { error: "Niektóre pola są już zajęte" },
        { status: 400 }
      )
    }

    const amount = fieldIds.length * 100 // $100 per field

    // Simulate payment processing
    // In production, integrate with Stripe here
    await new Promise((resolve) => setTimeout(resolve, 2000))

    // Create purchase record
    const purchase = await prisma.purchase.create({
      data: {
        userId: user.id,
        fieldIds,
        amount,
        status: "simulated",
      },
    })

    // Update field ownership
    await prisma.field.updateMany({
      where: {
        id: { in: fieldIds },
        ownerId: null, // Double-check they're still available
      },
      data: {
        ownerId: user.id,
      },
    })

    return NextResponse.json({
      success: true,
      purchase,
      message: "Zakup przebiegł pomyślnie",
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error("Error processing purchase:", error)
    return NextResponse.json(
      { error: "Wystąpił błąd podczas przetwarzania zakupu" },
      { status: 500 }
    )
  }
}

