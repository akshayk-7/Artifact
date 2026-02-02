"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { getDownloadUrl } from "../actions"
import { Download, Loader2 } from "lucide-react"

export function DownloadButton({
    releaseId,
    isPending
}: {
    releaseId: string,
    isPending: boolean
}) {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleDownload = async () => {
        setLoading(true)
        setError(null)
        try {
            const result = await getDownloadUrl(releaseId)
            if (result.success && result.url) {
                window.location.href = result.url
            } else {
                setError(result.error || "Failed to get download URL")
                alert(result.error || "Failed to get download URL")
            }
        } catch (e) {
            setError("An unexpected error occurred")
        } finally {
            setLoading(false)
        }
    }

    return (
        <Button
            className="h-10 px-6 font-bold"
            disabled={loading || isPending}
            onClick={handleDownload}
        >
            {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
                <Download className="mr-2 h-4 w-4" />
            )}
            {isPending ? "Processing..." : "Download Release"}
        </Button>
    )
}
