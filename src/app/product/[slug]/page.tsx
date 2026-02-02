import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { notFound } from "next/navigation"
import { Shield, Github, History, Download, ArrowRight, CheckCircle2, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import { RequestAccessButton } from "./request-access-button"

export default async function PublicProductPage({ params }: { params: { slug: string } }) {
    const session = await auth()
    const { slug } = await params

    const product = await prisma.product.findUnique({
        where: { slug },
        include: {
            owner: true,
            releases: {
                orderBy: { createdAt: "desc" }
            },
            _count: {
                select: { releases: true }
            }
        }
    })

    if (!product) notFound()

    const accessGrant = session?.user ? await prisma.accessGrant.findUnique({
        where: {
            userId_productId: {
                userId: session.user.id,
                productId: product.id
            }
        }
    }) : null

    return (
        <div className="min-h-screen bg-background text-foreground">
            {/* Simple Public Navbar */}
            <nav className="h-16 border-b border-border bg-background/50 backdrop-blur-md sticky top-0 z-50">
                <div className="container mx-auto px-4 h-full flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2">
                        <Shield className="text-brand w-6 h-6" />
                        <span className="font-bold text-xl tracking-tight">Artifact</span>
                    </Link>
                    <Button variant="ghost" asChild>
                        <Link href="/login">Sign In</Link>
                    </Button>
                </div>
            </nav>

            <main className="container mx-auto px-4 py-16 lg:py-24">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
                    {/* Main Info */}
                    <div className="lg:col-span-2 space-y-12">
                        <header className="space-y-6">
                            <div className="flex items-center gap-2 text-sm font-medium text-brand">
                                <Github className="w-4 h-4" />
                                {product.repoName}
                            </div>
                            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">
                                {product.name}
                            </h1>
                            <p className="text-xl text-muted-foreground leading-relaxed">
                                {product.description || "The future of GitHub-native distribution."}
                            </p>
                        </header>

                        {/* Releases Preview */}
                        <section className="space-y-8">
                            <div className="flex items-center justify-between">
                                <h2 className="text-2xl font-bold flex items-center gap-2">
                                    <History className="w-5 h-5 text-brand" /> Release History
                                </h2>
                                <div className="text-sm text-muted-foreground">
                                    {product._count.releases} versions published
                                </div>
                            </div>

                            {product.releases.length === 0 ? (
                                <div className="p-12 rounded-3xl border border-border bg-muted/20 text-center italic text-muted-foreground">
                                    No releases found for this product.
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {product.releases.map((release) => (
                                        <div key={release.id} className="p-6 rounded-2xl border border-border bg-card">
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-lg">v{release.version}</span>
                                                    <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-medium">
                                                        {release.commitHash.substring(0, 7)}
                                                    </span>
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    {formatDistanceToNow(new Date(release.createdAt))} ago
                                                </div>
                                            </div>
                                            <p className="text-sm text-muted-foreground line-clamp-2">
                                                {release.changelog || "Initial release."}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>

                    {/* Call to Action Sidebar */}
                    <div className="space-y-8">
                        <div className="p-8 rounded-3xl border border-border bg-card shadow-xl sticky top-24">
                            <div className="space-y-6">
                                <div>
                                    <div className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider">License Type</div>
                                    <div className="text-lg font-bold">{product.licenseType || "Standard"}</div>
                                </div>

                                <div className="space-y-4">
                                    <RequestAccessButton
                                        productId={product.id}
                                        authenticated={!!session?.user}
                                        grantStatus={accessGrant?.status}
                                    />

                                    {!session?.user && (
                                        <p className="text-xs text-center text-muted-foreground">
                                            Authentication via GitHub is required to request access.
                                        </p>
                                    )}

                                    {accessGrant?.status === "PENDING" && (
                                        <div className="flex justify-center">
                                            <div className="flex items-center gap-2 text-sm text-amber-500 font-medium bg-amber-500/10 px-4 py-2 rounded-full">
                                                <Clock className="w-4 h-4" /> Waiting for Approval
                                            </div>
                                        </div>
                                    )}

                                    {accessGrant?.status === "APPROVED" && (
                                        <div className="space-y-4">
                                            <div className="flex justify-center">
                                                <div className="flex items-center gap-2 text-sm text-emerald-500 font-medium bg-emerald-500/10 px-4 py-2 rounded-full">
                                                    <CheckCircle2 className="w-4 h-4" /> Access Granted
                                                </div>
                                            </div>
                                            <Button className="w-full" asChild>
                                                <Link href="/app/dashboard">
                                                    Go to Dashboard <ArrowRight className="ml-2 w-4 h-4" />
                                                </Link>
                                            </Button>
                                        </div>
                                    )}
                                </div>

                                <hr className="border-border" />

                                <div className="space-y-4">
                                    <h4 className="text-sm font-bold">What you get:</h4>
                                    <ul className="space-y-3">
                                        {[
                                            "Secure, gated access",
                                            "Automated updates",
                                            "Private releases",
                                            "License key generation"
                                        ].map((item, i) => (
                                            <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                                                <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5" />
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>

                        <div className="text-center">
                            <p className="text-xs text-muted-foreground mb-4">Developed by</p>
                            <div className="flex items-center justify-center gap-2 font-bold">
                                <div className="w-6 h-6 rounded-full overflow-hidden">
                                    <img src={product.owner.image || ""} alt="" />
                                </div>
                                {product.owner.username}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
