"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { updateAccessStatus } from "./actions"
import { Check, X, Loader2 } from "lucide-react"

export function AccessActionButtons({
    grantId,
    currentStatus
}: {
    grantId: string,
    currentStatus: string
}) {
    const [loading, setLoading] = useState<string | null>(null)

    const handleAction = async (status: "APPROVED" | "REVOKED") => {
        setLoading(status)
        try {
            await updateAccessStatus(grantId, status)
        } finally {
            setLoading(null)
        }
    }

    return (
        <div className="flex items-center gap-2">
            {currentStatus !== "APPROVED" && (
                <Button
                    size="sm"
                    className="bg-emerald-500 hover:bg-emerald-600 text-white"
                    disabled={loading !== null}
                    onClick={() => handleAction("APPROVED")}
                >
                    {loading === "APPROVED" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5 mr-1" />}
                    Approve
                </Button>
            )}

            {currentStatus !== "REVOKED" && (
                <Button
                    size="sm"
                    variant="outline"
                    className="text-red-500 border-red-500/20 hover:bg-red-500/5 hover:text-red-600"
                    disabled={loading !== null}
                    onClick={() => handleAction("REVOKED")}
                >
                    {loading === "REVOKED" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <X className="w-3.5 h-3.5 mr-1" />}
                    Revoke
                </Button>
            )}
        </div>
    )
}
