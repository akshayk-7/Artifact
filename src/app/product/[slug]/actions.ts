"use server"

import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function requestAccess(productId: string) {
    const session = await auth()

    if (!session?.user?.id) {
        return { success: false, error: "Authentication required" }
    }

    try {
        const existing = await prisma.accessGrant.findUnique({
            where: {
                userId_productId: {
                    userId: session.user.id,
                    productId
                }
            }
        })

        if (existing) {
            return { success: true, message: "Request already exists" }
        }

        await prisma.accessGrant.create({
            data: {
                userId: session.user.id,
                productId,
                status: "PENDING"
            }
        })

        revalidatePath(`/product/[slug]`, "layout")
        return { success: true }
    } catch (error) {
        console.error("Request access error:", error)
        return { success: false, error: "Failed to request access" }
    }
}
