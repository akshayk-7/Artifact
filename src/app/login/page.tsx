import { LoginButton } from "@/components/login-button"
import { Shield, Github } from "lucide-react"
import Link from "next/link"

export default function LoginPage() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl h-[500px] bg-brand/5 blur-[120px] rounded-full -z-10" />

            <div className="w-full max-w-md space-y-8 text-center">
                <div className="flex flex-col items-center gap-4">
                    <Link href="/" className="flex items-center gap-2 mb-4">
                        <div className="w-12 h-12 bg-brand rounded-2xl flex items-center justify-center text-white shadow-lg shadow-brand/20">
                            <Shield className="w-7 h-7" />
                        </div>
                    </Link>
                    <h1 className="text-3xl font-extrabold tracking-tight">Welcome back</h1>
                    <p className="text-muted-foreground">
                        Sign in with GitHub to access your products and releases.
                    </p>
                </div>

                <div className="p-8 rounded-3xl border border-border bg-card shadow-xl space-y-6">
                    <div className="flex justify-center">
                        <LoginButton />
                    </div>

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-border" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-card px-2 text-muted-foreground">GitHub-Native Identity</span>
                        </div>
                    </div>

                    <p className="text-xs text-muted-foreground text-center">
                        By connecting, you agree to our Terms of Service and Privacy Policy.
                    </p>
                </div>

                <p className="text-sm text-muted-foreground">
                    Don't have an account? <Link href="/" className="text-brand font-bold hover:underline">Get started for free</Link>
                </p>
            </div>
        </div>
    )
}
