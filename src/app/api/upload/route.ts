import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { writeFile, mkdir } from "fs/promises"
import { join } from "path"
import { existsSync } from "fs"

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    // @ts-ignore
    const userId = session?.user?.id

    if (!session || !userId) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const data = await req.formData()
    const files = data.getAll("file") as unknown as File[]
    const folderId = data.get("folderId") as string | null

    if (!files || files.length === 0) {
      return new NextResponse("No files provided", { status: 400 })
    }

    const uploadDir = join(process.cwd(), "public/uploads")
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true })
    }

    const results = []

    for (const file of files) {
      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)

      // Include timestamp to prevent overwriting files with the same name
      const uniqueName = `${Date.now()}-${Math.floor(Math.random() * 1000)}-${file.name.replace(/\s+/g, '-')}`
      const path = join(uploadDir, uniqueName)
      
      await writeFile(path, buffer)

      // Save to database
      const fileRecord = await prisma.file.create({
        data: {
          name: file.name,
          size: file.size,
          type: file.type,
          url: `/uploads/${uniqueName}`,
          userId: userId,
          folderId: folderId || null
        }
      })
      results.push(fileRecord)
    }

    return NextResponse.json(results)
  } catch (error) {
    console.error("UPLOAD ERROR", error)
    return new NextResponse("Upload failed", { status: 500 })
  }
}
