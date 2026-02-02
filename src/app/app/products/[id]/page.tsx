import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { notFound, redirect } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Package, History, Users, Settings, Plus, Github, ExternalLink, Shield } from "lucide-react"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"

export default async function ProductDetailPage({ params }: { params: { id: string } }) {
    const session = await auth()
    const { id } = await params

    const product = await prisma.product.findUnique({
        where: { id },
        include: {
            _count: {
                select: { releases: true, accessGrants: true }
            },
            releases: {
                orderBy: { createdAt: "desc" }
            },
            owner: true
        }
    })

    if (!product) notFound()
    if (product.ownerId !== session?.user?.id) redirect("/app/products")

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <Link href="/app/products" className="text-sm text-muted-foreground hover:text-foreground">Products</Link>
                        <span className="text-muted-foreground">/</span>
                        <span className="text-sm font-medium">{product.name}</span>
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight">{product.name}</h1>
                    <p className="text-muted-foreground">{product.repoName}</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" asChild>
                        <Link href={`/product/${product.slug}`} target="_blank">
                            <ExternalLink className="mr-2 h-4 w-4" /> Public Page
                        </Link>
                    </Button>
                    <Button asChild>
                        <Link href={`/app/products/${product.id}/releases/new`}>
                            <Plus className="mr-2 h-4 w-4" /> New Release
                        </Link>
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* Releases Section */}
                    <section className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold">Releases</h2>
                        </div>

                        {product.releases.length === 0 ? (
                            <div className="p-8 rounded-2xl border border-dashed border-border bg-muted/20 text-center">
                                <p className="text-muted-foreground mb-4">No releases yet.</p>
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={`/app/products/${product.id}/releases/new`}>Create First Release</Link>
                                </Button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {product.releases.map((release: any) => (
                                    <div key={release.id} className="p-6 rounded-2xl border border-border bg-card flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="font-bold text-lg">v{release.version}</span>
                                                <span className="text-xs px-2 py-0.5 rounded-full bg-brand/10 text-brand font-medium">Latest</span>
                                            </div>
                                            <p className="text-sm text-muted-foreground mb-2">{release.changelog || "No changelog provided."}</p>
                                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                                <span className="flex items-center gap-1">
                                                    <Github className="w-3 h-3" /> {release.commitHash.substring(0, 7)}
                                                </span>
                                                <span>{formatDistanceToNow(new Date(release.createdAt))} ago</span>
                                            </div>
                                        </div>
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href={`/app/releases/${release.id}`}>Details</Link>
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>

                <div className="space-y-8">
                    {/* Stats Card */}
                    <div className="p-6 rounded-2xl border border-border bg-card space-y-6">
                        <h3 className="font-bold">Summary</h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground flex items-center gap-2">
                                    <Plus className="w-4 h-4" /> Visibility
                                </span>
                                <span className="font-medium">{product.visibility}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground flex items-center gap-2">
                                    <Users className="w-4 h-4" /> Active Users
                                </span>
                                <span className="font-medium">{product._count.accessGrants}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground flex items-center gap-2">
                                    <Shield className="w-4 h-4" /> License
                                </span>
                                <span className="font-medium">{product.licenseType || "None"}</span>
                            </div>
                        </div>
                        <Button variant="outline" className="w-full" asChild>
                            <Link href={`/app/products/${product.id}/settings`}>
                                <Settings className="mr-2 h-4 w-4" /> Product Settings
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
