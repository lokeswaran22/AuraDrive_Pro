import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  // @ts-ignore
  const userId = session?.user?.id

  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const { fileIds, folderIds, isDeleted } = await request.json()
    
    // Explicitly update items belonging ONLY to the session user
    if (fileIds && fileIds.length > 0) {
      await prisma.file.updateMany({
        where: { 
          id: { in: fileIds }, 
          userId: userId 
        },
        data: { isDeleted: !!isDeleted } // Ensure boolean
      })
    }
    
    if (folderIds && folderIds.length > 0) {
      await prisma.folder.updateMany({
        where: { 
          id: { in: folderIds }, 
          userId: userId 
        },
        data: { isDeleted: !!isDeleted } // Ensure boolean
      })
    }

    return NextResponse.json({ success: true, count: (fileIds?.length || 0) + (folderIds?.length || 0) })
  } catch (error) {
    console.error("BULK_TRASH_ERROR", error)
    return NextResponse.json({ error: "Bulk trash action failed" }, { status: 500 })
  }
}
