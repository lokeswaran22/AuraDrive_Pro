import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    // @ts-ignore
    const userId = session?.user?.id

    if (!session || !userId) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const { name, image } = await req.json()

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        name: name || undefined,
        image: image || undefined,
      }
    })

    return NextResponse.json(updatedUser)
  } catch (error) {
    console.error("UPDATE_PROFILE_ERROR", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}
