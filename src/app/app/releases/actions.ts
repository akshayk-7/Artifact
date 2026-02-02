"use server"

import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { getSignedDownloadUrl } from "@/lib/s3"

export async function getDownloadUrl(releaseId: string) {
    const session = await auth()

    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" }
    }

    try {
        const release = await prisma.release.findUnique({
            where: { id: releaseId },
            include: { product: true }
        })

        if (!release) {
            return { success: false, error: "Release not found" }
        }

        // Check if user is owner or has approved access
        const isOwner = release.product.ownerId === session.user.id
        const accessGrant = await prisma.accessGrant.findUnique({
            where: {
                userId_productId: {
                    userId: session.user.id,
                    productId: release.productId
                }
            }
        })

        const isApproved = accessGrant?.status === "APPROVED"

        if (!isOwner && !isApproved) {
            return { success: false, error: "Access denied" }
        }

        if (release.s3Key === "pending") {
            return { success: false, error: "Release archive is still being generated. Please wait." }
        }

        const signedUrl = await getSignedDownloadUrl(release.s3Key)
        return { success: true, url: signedUrl }
    } catch (error) {
        console.error("Get download URL error:", error)
        return { success: false, error: "Failed to generate download link" }
    }
}
