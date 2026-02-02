import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { getUserRepos } from "@/lib/github"
import { NewProductForm } from "./new-product-form"
import { redirect } from "next/navigation"

export default async function NewProductPage() {
    const session = await auth()
    if (!session?.user) redirect("/login")

    const account = await prisma.account.findFirst({
        where: { userId: session.user.id, provider: "github" }
    })

    if (!account?.access_token) {
        return <div>GitHub account not connected properly. Please sign out and sign in again.</div>
    }

    const repos = await getUserRepos(account.access_token)

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Create Product</h1>
                <p className="text-muted-foreground">
                    Connect a GitHub repository to start managing gated releases.
                </p>
            </div>

            <div className="p-8 rounded-3xl border border-border bg-card">
                <NewProductForm repos={repos} />
            </div>
        </div>
    )
}
