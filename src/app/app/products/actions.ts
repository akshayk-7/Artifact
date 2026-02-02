"use server"

import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { inngest } from "@/inngest/client"

export async function createProduct(data: {
    name: string
    description?: string
    slug: string
    repoId: number
    repoName: string
    visibility: "PUBLIC" | "PRIVATE" | "INVITE_ONLY"
    licenseType?: string
}) {
    const session = await auth()

    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" }
    }

    try {
        // Check if slug is taken
        const existing = await prisma.product.findUnique({
            where: { slug: data.slug }
        })

        if (existing) {
            return { success: false, error: "Slug is already in use" }
        }

        const product = await prisma.product.create({
            data: {
                ...data,
                ownerId: session.user.id,
            }
        })

        revalidatePath("/app/products")
        return { success: true, productId: product.id }
    } catch (error) {
        console.error("Create product error:", error)
        return { success: false, error: "Failed to create product" }
    }
}

export async function createRelease(data: {
    productId: string
    version: string
    changelog?: string
    commitHash: string
    refName: string
}) {
    const session = await auth()

    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" }
    }

    try {
        const product = await prisma.product.findUnique({
            where: { id: data.productId }
        })

        if (!product || product.ownerId !== session.user.id) {
            return { success: false, error: "Product not found" }
        }

        const release = await prisma.release.create({
            data: {
                productId: data.productId,
                version: data.version,
                changelog: data.changelog,
                commitHash: data.commitHash,
                tagName: data.refName,
                s3Key: "pending", // Will be updated by Inngest
            }
        })

        // Get GitHub token
        const account = await prisma.account.findFirst({
            where: { userId: session.user.id, provider: "github" }
        })

        // Trigger Inngest snapshot
        const [owner, repo] = product.repoName.split("/")
        await inngest.send({
            name: "repo/snapshot.requested",
            data: {
                productId: product.id,
                releaseId: release.id,
                owner,
                repo,
                ref: data.commitHash,
                accessToken: account?.access_token
            }
        })

        revalidatePath(`/app/products/${data.productId}`)
        return { success: true, releaseId: release.id }
    } catch (error) {
        console.error("Create release error:", error)
        return { success: false, error: "Failed to create release" }
    }
}
