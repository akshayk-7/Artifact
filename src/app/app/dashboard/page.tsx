import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { Shield, Package, History, Users } from "lucide-react"

export default async function DashboardPage() {
    const session = await auth()

    const stats = [
        {
            label: "Total Products",
            value: await prisma.product.count({ where: { ownerId: session?.user?.id } }),
            icon: Package,
        },
        {
            label: "Active Releases",
            value: await prisma.release.count({
                where: { product: { ownerId: session?.user?.id } },
            }),
            icon: History,
        },
        {
            label: "Access Requests",
            value: await prisma.accessGrant.count({
                where: { product: { ownerId: session?.user?.id }, status: "PENDING" },
            }),
            icon: Users,
        },
        {
            label: "Approved Users",
            value: await prisma.accessGrant.count({
                where: { product: { ownerId: session?.user?.id }, status: "APPROVED" },
            }),
            icon: Shield,
        },
    ]

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                <p className="text-muted-foreground">
                    Welcome back, {session?.user?.name}. Here's what's happening today.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => (
                    <div
                        key={stat.label}
                        className="p-6 rounded-2xl border border-border bg-card text-card-foreground shadow-sm"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-10 h-10 bg-brand/10 rounded-lg flex items-center justify-center text-brand">
                                <stat.icon className="w-5 h-5" />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                            <p className="text-3xl font-bold">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Recent Activity placeholder */}
                <div className="p-8 rounded-2xl border border-border bg-card">
                    <h3 className="text-lg font-bold mb-6">Recent Activity</h3>
                    <p className="text-sm text-muted-foreground italic">No recent activity found.</p>
                </div>

                {/* Quick Actions placeholder */}
                <div className="p-8 rounded-2xl border border-border bg-card">
                    <h3 className="text-lg font-bold mb-6">Quick Actions</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <a href="/app/products/new" className="p-4 rounded-xl bg-brand/5 border border-brand/20 text-brand text-center text-sm font-medium hover:bg-brand/10 transition-colors">
                            New Product
                        </a>
                        <a href="/app/releases" className="p-4 rounded-xl bg-muted border border-border text-center text-sm font-medium hover:bg-accent transition-colors">
                            Create Release
                        </a>
                    </div>
                </div>
            </div>
        </div>
    )
}
