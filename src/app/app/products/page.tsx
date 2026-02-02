import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { Button } from "@/components/ui/button"
import { Package, Plus, ExternalLink, Users } from "lucide-react"
import Link from "next/link"

export default async function ProductsPage() {
    const session = await auth()

    const products = await prisma.product.findMany({
        where: { ownerId: session?.user?.id },
        orderBy: { createdAt: "desc" },
        include: {
            _count: {
                select: { releases: true, accessGrants: true }
            }
        }
    })

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Products</h1>
                    <p className="text-muted-foreground">
                        Manage your gated GitHub repositories.
                    </p>
                </div>
                <Button asChild>
                    <Link href="/app/products/new">
                        <Plus className="mr-2 h-4 w-4" /> New Product
                    </Link>
                </Button>
            </div>

            {products.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 bg-muted/20 border border-dashed border-border rounded-3xl text-center">
                    <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mb-6">
                        <Package className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">No products found</h3>
                    <p className="text-muted-foreground max-w-sm mb-8">
                        Start by connecting a GitHub repository to create your first protected product.
                    </p>
                    <Button asChild>
                        <Link href="/app/products/new">Get Started</Link>
                    </Button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {products.map((product) => (
                        <Link
                            key={product.id}
                            href={`/app/products/${product.id}`}
                            className="group p-6 rounded-2xl border border-border bg-card hover:border-brand/50 hover:bg-brand/[0.02] transition-all"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                                    {product.visibility}
                                </div>
                                <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-brand transition-colors" />
                            </div>
                            <h3 className="text-xl font-bold mb-2 group-hover:text-brand transition-colors">
                                {product.name}
                            </h3>
                            <p className="text-sm text-muted-foreground line-clamp-2 mb-6">
                                {product.description || "No description provided."}
                            </p>
                            <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground">
                                <div className="flex items-center gap-1.5">
                                    <Package className="w-3.5 h-3.5" />
                                    {product._count.releases} Releases
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <Users className="w-3.5 h-3.5" />
                                    {product._count.accessGrants} Users
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    )
}
