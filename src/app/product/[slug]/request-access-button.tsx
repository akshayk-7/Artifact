"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { requestAccess } from "./actions"
import { Github, Loader2, ArrowRight } from "lucide-react"

export function RequestAccessButton({
    productId,
    authenticated,
    grantStatus
}: {
    productId: string,
    authenticated: boolean,
    grantStatus?: string
}) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)

    const handleRequest = async () => {
        if (!authenticated) {
            router.push("/login")
            return
        }

        setLoading(true)
        try {
            await requestAccess(productId)
        } finally {
            setLoading(false)
        }
    }

    if (grantStatus) return null

    return (
        <Button
            className="w-full h-12 text-lg font-bold"
            size="lg"
            disabled={loading}
            onClick={handleRequest}
        >
            {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
                <>
                    {authenticated ? "Request Access" : "Connect GitHub to Request"}
                    <ArrowRight className="ml-2 w-5 h-5" />
                </>
            )}
        </Button>
    )
}
