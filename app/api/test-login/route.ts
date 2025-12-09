import { NextResponse } from "next/server"
import { compare } from "bcryptjs"
import { prisma } from "@/lib/db"

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json()

    console.log("TEST LOGIN - Email:", email)

    const user = await prisma.user.findUnique({
      where: { email }
    })

    if (!user) {
      return NextResponse.json({ 
        success: false, 
        error: "User not found",
        debug: { email, userExists: false }
      })
    }

    console.log("TEST LOGIN - User found:", user.id)

    const isPasswordValid = await compare(password, user.password)

    console.log("TEST LOGIN - Password valid:", isPasswordValid)

    return NextResponse.json({
      success: isPasswordValid,
      debug: {
        email,
        userExists: true,
        userId: user.id,
        passwordValid: isPasswordValid,
        hashedPasswordLength: user.password.length
      }
    })
  } catch (error: any) {
    console.error("TEST LOGIN - Error:", error)
    return NextResponse.json({
      success: false,
      error: error.message
    })
  }
}

