"use client"

import { useSession, signIn, signOut } from "next-auth/react"
import { Button } from "./ui/button"
import { Github } from "lucide-react"

export function LoginButton() {
    const { data: session, status } = useSession()

    if (status === "loading") {
        return <Button variant="outline" disabled className="animate-pulse">Loading...</Button>
    }

    if (session) {
        return (
            <Button variant="outline" onClick={() => signOut()}>
                Sign Out
            </Button>
        )
    }

    return (
        <Button onClick={() => signIn("github", { redirectTo: "/app/dashboard" })}>
            <Github className="mr-2 h-4 w-4" />
            Connect GitHub
        </Button>
    )
}
