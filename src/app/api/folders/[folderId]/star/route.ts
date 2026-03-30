import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function PATCH(
  request: NextRequest,
  props: { params: Promise<{ folderId: string }> }
) {
  const { folderId } = await props.params;
  const session = await getServerSession(authOptions)
  // @ts-ignore
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const { isStarred } = await request.json()
    const updated = await prisma.folder.update({
      // @ts-ignore [FIXED] Using async-resolved ID
      where: { id: folderId, userId: session.user.id },
      data: { isStarred }
    })
    return NextResponse.json(updated)
  } catch (error) {
    return NextResponse.json({ error: "Update failed" }, { status: 500 })
  }
}
