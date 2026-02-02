import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { History, Package, Download, ChevronRight, Clock, Shield } from "lucide-react"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import { Button } from "@/components/ui/button"

export default async function GlobalReleasesPage() {
    const session = await auth()
    if (!session?.user) return null

    // Fetch releases for products I own
    const myProductReleases = await prisma.release.findMany({
        where: {
            product: { ownerId: session.user.id }
        },
        include: {
            product: true
        },
        orderBy: { createdAt: "desc" }
    })

    // Fetch releases for products I have access to
    const accessedReleases = await prisma.release.findMany({
        where: {
            product: {
                accessGrants: {
                    some: {
                        userId: session.user.id,
                        status: "APPROVED"
                    }
                }
            }
        },
        include: {
            product: true
        },
        orderBy: { createdAt: "desc" }
    })

    // Combine and sort (de-duplicate if necessary)
    const allReleases = [...myProductReleases, ...accessedReleases]
        .filter((v, i, a) => a.findIndex(t => t.id === v.id) === i)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Releases</h1>
                <p className="text-muted-foreground">
                    Versions and updates for all products you manage or have access to.
                </p>
            </div>

            <div className="rounded-2xl border border-border bg-card overflow-hidden">
                {allReleases.length === 0 ? (
                    <div className="p-12 text-center">
                        <History className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-bold mb-1">No releases found</h3>
                        <p className="text-sm text-muted-foreground">When you create or get access to releases, they will appear here.</p>
                    </div>
                ) : (
                    <div className="divide-y divide-border">
                        {allReleases.map((release) => {
                            const isOwner = release.product.ownerId === session.user.id
                            return (
                                <Link
                                    key={release.id}
                                    href={`/app/releases/${release.id}`}
                                    className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-muted/5 transition-colors group"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-xl border border-border flex items-center justify-center bg-muted/20 group-hover:bg-brand/5 group-hover:border-brand/20 transition-colors">
                                            <History className="w-6 h-6 text-muted-foreground group-hover:text-brand transition-colors" />
                                        </div>
                                        <div>
                                            <div className="font-bold flex items-center gap-2">
                                                v{release.version}
                                                <span className="text-xs font-normal text-muted-foreground">for</span>
                                                <span className="text-brand">{release.product.name}</span>
                                                {isOwner && (
                                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-brand/10 text-brand font-bold uppercase tracking-wider">Owner</span>
                                                )}
                                            </div>
                                            <div className="text-sm text-muted-foreground flex items-center gap-4 mt-1">
                                                <span className="flex items-center gap-1.5">
                                                    <Clock className="w-3.5 h-3.5" />
                                                    {formatDistanceToNow(new Date(release.createdAt))} ago
                                                </span>
                                                <span className="flex items-center gap-1.5">
                                                    <Shield className="w-3.5 h-3.5" />
                                                    {release.s3Key === "pending" ? "Processing" : "Available"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        <div className="text-right hidden md:block">
                                            <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Commit</div>
                                            <div className="text-sm font-mono">{release.commitHash.substring(0, 7)}</div>
                                        </div>
                                        <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-brand transition-transform group-hover:translate-x-1" />
                                    </div>
                                </Link>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}
