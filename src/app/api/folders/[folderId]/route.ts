import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function DELETE(
  req: Request,
  props: { params: Promise<{ folderId: string }> }
) {
  try {
    const { folderId } = await props.params;
    const session = await getServerSession(authOptions)
    // @ts-ignore
    const userId = session?.user?.id

    if (!session || !userId) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const folder = await prisma.folder.findUnique({
      where: { id: folderId }
    })

    if (!folder || folder.userId !== userId) {
      return new NextResponse("Folder not found", { status: 404 })
    }

    // Cascade delete is handled by prisma since relation includes files, subfolders.
    await prisma.folder.delete({
      where: { id: folderId }
    })

    return new NextResponse("Folder deleted", { status: 200 })
  } catch (error) {
    console.error("DELETE_FOLDER_ERROR", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}
