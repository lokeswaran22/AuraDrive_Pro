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

    // Simplified: Return all folders for the user so the dashboard can handle client-side tree rendering/filtering
    const folders = await prisma.folder.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" }
    })

    return NextResponse.json(folders)
  } catch (error) {
    console.error("GET_FOLDERS_ERROR", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    // @ts-ignore
    const userId = session?.user?.id

    if (!session || !userId) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const { name, parentId } = await req.json()

    if (!name) {
      return new NextResponse("Missing name", { status: 400 })
    }

    const folder = await prisma.folder.create({
      data: {
        name,
        userId,
        parentId: parentId || null
      }
    })

    return NextResponse.json(folder)
  } catch (error) {
    console.error("CREATE_FOLDER_ERROR", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}
