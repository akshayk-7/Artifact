import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { getRepoBranches, getRepoTags } from "@/lib/github"
import { notFound, redirect } from "next/navigation"
import { NewReleaseForm } from "./new-release-form"

export default async function NewReleasePage({ params }: { params: { id: string } }) {
    const session = await auth()
    const { id } = await params

    const product = await prisma.product.findUnique({
        where: { id },
    })

    if (!product) notFound()
    if (product.ownerId !== session?.user?.id) redirect("/app/products")

    const account = await prisma.account.findFirst({
        where: { userId: session.user.id, provider: "github" }
    })

    if (!account?.access_token) {
        return <div>GitHub account not connected.</div>
    }

    const [owner, repo] = product.repoName.split("/")
    const branches = await getRepoBranches(account.access_token, owner, repo)
    const tags = await getRepoTags(account.access_token, owner, repo)

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">New Release</h1>
                <p className="text-muted-foreground">
                    Snapshot your repository and publish a new version of {product.name}.
                </p>
            </div>

            <div className="p-8 rounded-3xl border border-border bg-card">
                <NewReleaseForm
                    productId={product.id}
                    branches={branches}
                    tags={tags}
                />
            </div>
        </div>
    )
}
