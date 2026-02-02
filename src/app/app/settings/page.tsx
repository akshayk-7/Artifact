import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    User,
    Mail,
    Github,
    Settings as SettingsIcon,
    Bell,
    Shield,
    CreditCard
} from "lucide-react"

export default async function SettingsPage() {
    const session = await auth()

    if (!session?.user) return null

    return (
        <div className="max-w-4xl mx-auto space-y-12">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
                <p className="text-muted-foreground">
                    Manage your account and platform preferences.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                <aside className="space-y-1">
                    <nav className="flex flex-col space-y-1">
                        <Button variant="ghost" className="justify-start bg-muted">
                            <User className="mr-2 h-4 w-4" /> Profile
                        </Button>
                        <Button variant="ghost" className="justify-start opacity-50 cursor-not-allowed">
                            <Bell className="mr-2 h-4 w-4" /> Notifications
                        </Button>
                        <Button variant="ghost" className="justify-start opacity-50 cursor-not-allowed">
                            <Shield className="mr-2 h-4 w-4" /> Security
                        </Button>
                        <Button variant="ghost" className="justify-start opacity-50 cursor-not-allowed">
                            <CreditCard className="mr-2 h-4 w-4" /> Billing
                        </Button>
                    </nav>
                </aside>

                <div className="lg:col-span-2 space-y-8">
                    {/* Profile Section */}
                    <section className="p-8 rounded-3xl border border-border bg-card space-y-6">
                        <h3 className="text-lg font-bold">Profile Details</h3>

                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Name</label>
                                    <Input defaultValue={session.user.name || ""} readOnly />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Username</label>
                                    <div className="relative">
                                        <Github className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <Input className="pl-10" defaultValue={session.user.username || ""} readOnly />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input className="pl-10" defaultValue={session.user.email || ""} readOnly />
                                </div>
                                <p className="text-xs text-muted-foreground italic">
                                    Your profile information is synced from GitHub.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Connected Accounts */}
                    <section className="p-8 rounded-3xl border border-border bg-card space-y-6">
                        <h3 className="text-lg font-bold">Connected Accounts</h3>

                        <div className="flex items-center justify-between p-4 rounded-2xl border border-border bg-muted/20">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-black rounded-lg flex items-center justify-center text-white">
                                    <Github className="w-6 h-6" />
                                </div>
                                <div>
                                    <div className="font-bold">GitHub</div>
                                    <div className="text-sm text-muted-foreground">Connected as @{session.user.username}</div>
                                </div>
                            </div>
                            <span className="text-xs text-emerald-500 font-bold uppercase tracking-wider">Active</span>
                        </div>
                    </section>

                    <div className="flex justify-end pt-4">
                        <Button className="opacity-50 cursor-not-allowed">Save Changes</Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
