import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    // @ts-ignore
    const userId = session?.user?.id

    if (!session || !userId) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    // Return EVERYTHING for this user, let the dashboard handle the view-specific filtering
    const files = await prisma.file.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" }
    })

    return NextResponse.json(files)
  } catch (error) {
    console.error("GET_FILES_ERROR", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}
