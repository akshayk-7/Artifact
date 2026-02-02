import { inngest } from "./client"
import { getOctokit } from "@/lib/github"
import { uploadToS3 } from "@/lib/s3"
import { prisma } from "@/lib/prisma"

export const snapshotRepo = inngest.createFunction(
    { id: "snapshot-repo" },
    { event: "repo/snapshot.requested" },
    async ({ event, step }) => {
        const { productId, releaseId, owner, repo, ref, accessToken } = event.data

        const archive = await step.run("fetch-archive", async () => {
            const octokit = getOctokit(accessToken)
            const { data } = await octokit.rest.repos.downloadTarballArchive({
                owner,
                repo,
                ref,
            })
            // GitHub API returns an ArrayBuffer for archives
            return Buffer.from(data as any)
        })

        const s3Key = await step.run("upload-to-s3", async () => {
            const key = `releases/${productId}/${releaseId}.tar.gz`
            await uploadToS3(key, archive, "application/gzip")
            return key
        })

        await step.run("update-release-status", async () => {
            await prisma.release.update({
                where: { id: releaseId },
                data: { s3Key },
            })
        })

        return { s3Key }
    }
)
