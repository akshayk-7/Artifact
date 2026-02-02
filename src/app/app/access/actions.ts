"use server"

import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function updateAccessStatus(grantId: string, status: "APPROVED" | "REVOKED") {
    const session = await auth()

    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" }
    }

    try {
        const grant = await prisma.accessGrant.findUnique({
            where: { id: grantId },
            include: { product: true }
        })

        if (!grant || grant.product.ownerId !== session.user.id) {
            return { success: false, error: "Access grant not found" }
        }

        await prisma.$transaction(async (tx) => {
            await tx.accessGrant.update({
                where: { id: grantId },
                data: { status }
            })

            if (status === "APPROVED") {
                // Create license if it doesn't exist
                const existingLicense = await tx.license.findUnique({
                    where: { accessGrantId: grantId }
                })

                if (!existingLicense) {
                    await tx.license.create({
                        data: { accessGrantId: grantId }
                    })
                }
            }
        })

        revalidatePath("/app/access")
        revalidatePath(`/app/products/${grant.productId}`)
        return { success: true }
    } catch (error) {
        console.error("Update access error:", error)
        return { success: false, error: "Failed to update access status" }
    }
}
