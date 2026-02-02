import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { Button } from "@/components/ui/button"
import {
    Shield,
    Users,
    CheckCircle2,
    XCircle,
    Clock,
    ExternalLink
} from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { AccessActionButtons } from "./access-action-buttons"

export default async function AccessPage() {
    const session = await auth()

    const grants = await prisma.accessGrant.findMany({
        where: {
            product: {
                ownerId: session?.user?.id
            }
        },
        include: {
            user: true,
            product: true,
            license: true
        },
        orderBy: {
            createdAt: "desc"
        }
    })

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Access Management</h1>
                <p className="text-muted-foreground">
                    Manage user access requests for your products.
                </p>
            </div>

            <div className="rounded-2xl border border-border bg-card overflow-hidden">
                {grants.length === 0 ? (
                    <div className="p-12 text-center">
                        <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-bold mb-1">No access requests</h3>
                        <p className="text-sm text-muted-foreground">When users request access to your products, they will appear here.</p>
                    </div>
                ) : (
                    <div className="divide-y divide-border">
                        {grants.map((grant) => (
                            <div key={grant.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-muted/5 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full border border-border flex items-center justify-center bg-muted/20 overflow-hidden">
                                        {grant.user.image ? (
                                            <img src={grant.user.image} alt={grant.user.name || ""} className="w-full h-full object-cover" />
                                        ) : (
                                            <Users className="w-6 h-6 text-muted-foreground" />
                                        )}
                                    </div>
                                    <div>
                                        <div className="font-bold flex items-center gap-2">
                                            {grant.user.name || grant.user.email}
                                            <span className="text-xs font-normal text-muted-foreground">requested access to</span>
                                            <span className="text-brand">{grant.product.name}</span>
                                        </div>
                                        <div className="text-sm text-muted-foreground flex items-center gap-4 mt-1">
                                            <span className="flex items-center gap-1.5">
                                                <Clock className="w-3.5 h-3.5" />
                                                {formatDistanceToNow(new Date(grant.createdAt))} ago
                                            </span>
                                            {grant.status === "PENDING" && (
                                                <span className="flex items-center gap-1.5 text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
                                                    <Clock className="w-3 h-3" /> Pending
                                                </span>
                                            )}
                                            {grant.status === "APPROVED" && (
                                                <span className="flex items-center gap-1.5 text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
                                                    <CheckCircle2 className="w-3 h-3" /> Approved
                                                </span>
                                            )}
                                            {grant.status === "REVOKED" && (
                                                <span className="flex items-center gap-1.5 text-red-500 bg-red-500/10 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
                                                    <XCircle className="w-3 h-3" /> Revoked
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    {grant.license && (
                                        <div className="text-xs font-mono bg-muted px-2 py-1 rounded border border-border">
                                            {grant.license.key.substring(0, 8)}...
                                        </div>
                                    )}
                                    <AccessActionButtons grantId={grant.id} currentStatus={grant.status} />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
