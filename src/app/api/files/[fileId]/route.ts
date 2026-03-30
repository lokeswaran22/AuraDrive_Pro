import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { unlink } from "fs/promises"
import { join } from "path"
import { existsSync } from "fs"

export async function DELETE(
  req: Request,
  props: { params: Promise<{ fileId: string }> }
) {
  try {
    const { fileId } = await props.params;
    const session = await getServerSession(authOptions)
    // @ts-ignore
    const userId = session?.user?.id

    if (!session || !userId) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const file = await prisma.file.findUnique({
      where: { id: fileId }
    })

    if (!file || file.userId !== userId) {
      return new NextResponse("File not found", { status: 404 })
    }

    // Delete record from DB
    await prisma.file.delete({
      where: { id: fileId }
    })

    // Optionally delete from local filesystem if in public/uploads
    const filePath = join(process.cwd(), "public", file.url)
    if (existsSync(filePath)) {
      await unlink(filePath)
    }

    return new NextResponse("File deleted", { status: 200 })
  } catch (error) {
    console.error("DELETE_FILE_ERROR", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}
