import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { notFound, redirect } from "next/navigation"
import { History, Github, Download, Clock, Package, Shield, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import { DownloadButton } from "./download-button"

export default async function ReleaseDetailPage({ params }: { params: { id: string } }) {
    const session = await auth()
    const { id } = await params

    const release = await prisma.release.findUnique({
        where: { id },
        include: {
            product: {
                include: {
                    owner: true
                }
            }
        }
    })

    if (!release) notFound()

    // Check access
    const isOwner = release.product.ownerId === session?.user?.id
    const accessGrant = session?.user ? await prisma.accessGrant.findUnique({
        where: {
            userId_productId: {
                userId: session.user.id,
                productId: release.productId
            }
        }
    }) : null

    const isApproved = accessGrant?.status === "APPROVED"

    if (!isOwner && !isApproved) {
        redirect("/app/dashboard")
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <Link href="/app/products" className="text-sm text-muted-foreground hover:text-foreground">Products</Link>
                        <span className="text-muted-foreground">/</span>
                        <Link href={`/app/products/${release.productId}`} className="text-sm text-muted-foreground hover:text-foreground">{release.product.name}</Link>
                        <span className="text-muted-foreground">/</span>
                        <span className="text-sm font-medium">v{release.version}</span>
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight">Release v{release.version}</h1>
                    <p className="text-muted-foreground">{release.product.name}</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" asChild>
                        <Link href={`/product/${release.product.slug}`} target="_blank">
                            <ExternalLink className="mr-2 h-4 w-4" /> View Product
                        </Link>
                    </Button>
                    <DownloadButton releaseId={release.id} isPending={release.s3Key === "pending"} />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* Release Info */}
                    <section className="p-8 rounded-3xl border border-border bg-card space-y-8">
                        <div className="flex items-center justify-between border-b border-border pb-6">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-brand/10 rounded-xl flex items-center justify-center text-brand">
                                    <History className="w-6 h-6" />
                                </div>
                                <div>
                                    <div className="text-lg font-bold">Metadata</div>
                                    <div className="text-sm text-muted-foreground">Snapshot details from GitHub</div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-sm text-muted-foreground mb-1">Published</div>
                                <div className="font-medium">{formatDistanceToNow(new Date(release.createdAt))} ago</div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground flex items-center gap-2">
                                        <Github className="w-4 h-4" /> Commit
                                    </span>
                                    <span className="font-mono bg-muted px-1.5 py-0.5 rounded">{release.commitHash.substring(0, 7)}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground flex items-center gap-2">
                                        <Clock className="w-4 h-4" /> Tag / Ref
                                    </span>
                                    <span className="font-medium">{release.tagName || release.commitHash.substring(0, 7)}</span>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground flex items-center gap-2">
                                        <Shield className="w-4 h-4" /> Status
                                    </span>
                                    <span className={release.s3Key === "pending" ? "text-amber-500 font-medium" : "text-emerald-500 font-medium"}>
                                        {release.s3Key === "pending" ? "Processing" : "Ready for download"}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground flex items-center gap-2">
                                        <Package className="w-4 h-4" /> Repository
                                    </span>
                                    <span className="font-medium">{release.product.repoName}</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4 pt-4 border-t border-border">
                            <h3 className="font-bold">Changelog</h3>
                            <div className="p-6 rounded-2xl bg-muted/20 text-sm leading-relaxed whitespace-pre-wrap">
                                {release.changelog || "No changelog provided for this release."}
                            </div>
                        </div>
                    </section>
                </div>

                <div className="space-y-8">
                    {/* Seller Card (if user is buyer) */}
                    {!isOwner && (
                        <div className="p-6 rounded-2xl border border-border bg-card space-y-6">
                            <h3 className="font-bold">Seller Information</h3>
                            <div className="flex items-center gap-4 p-4 rounded-xl bg-muted/20 border border-border">
                                <div className="w-10 h-10 rounded-full overflow-hidden border border-border">
                                    <img src={release.product.owner.image || ""} alt="" />
                                </div>
                                <div>
                                    <div className="font-bold">{release.product.owner.name}</div>
                                    <div className="text-xs text-muted-foreground">@{release.product.owner.username}</div>
                                </div>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                You have been granted access to this product. Future updates will be available here.
                            </p>
                        </div>
                    )}

                    {/* Quick Actions (if user is owner) */}
                    {isOwner && (
                        <div className="p-6 rounded-2xl border border-border bg-card space-y-4">
                            <h3 className="font-bold">Admin Actions</h3>
                            <Button variant="outline" className="w-full justify-start" asChild>
                                <Link href={`/app/products/${release.productId}`}>
                                    <Package className="mr-2 h-4 w-4" /> View Product
                                </Link>
                            </Button>
                            <p className="text-[10px] text-muted-foreground uppercase tracking-widest text-center">
                                This release is currently {release.product.visibility}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
