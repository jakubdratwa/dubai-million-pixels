import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/simple-auth"
import { prisma } from "@/lib/db"

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get all fields owned by the user
    const fields = await prisma.field.findMany({
      where: {
        ownerId: user.id,
      },
      orderBy: {
        updatedAt: "desc",
      },
    })

    return NextResponse.json(fields)
  } catch (error) {
    console.error("Error fetching user fields:", error)
    return NextResponse.json(
      { error: "Failed to fetch fields" },
      { status: 500 }
    )
  }
}

