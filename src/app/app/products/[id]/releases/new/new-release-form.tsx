"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select"
import { createRelease } from "@/app/app/products/actions"
import { Loader2 } from "lucide-react"

const formSchema = z.object({
    version: z.string().min(1, "Version is required"),
    changelog: z.string().optional(),
    refType: z.enum(["branch", "tag"]),
    refName: z.string().min(1, "Reference is required"),
})

export function NewReleaseForm({
    productId,
    branches,
    tags
}: {
    productId: string,
    branches: any[],
    tags: any[]
}) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        formState: { errors },
    } = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            refType: "branch",
        }
    })

    const refType = watch("refType")

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        setLoading(true)
        setError(null)

        // Find commit hash
        let commitHash = ""
        if (values.refType === "branch") {
            commitHash = branches.find(b => b.name === values.refName)?.commit.sha || ""
        } else {
            commitHash = tags.find(t => t.name === values.refName)?.commit.sha || ""
        }

        try {
            const result = await createRelease({
                productId,
                ...values,
                commitHash
            })

            if (result.success) {
                router.push(`/app/products/${productId}`)
            } else {
                setError(result.error || "Failed to create release")
            }
        } catch (e) {
            setError("An unexpected error occurred")
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {error && (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-medium">
                    {error}
                </div>
            )}

            <div className="space-y-2">
                <label className="text-sm font-medium">Version</label>
                <Input {...register("version")} placeholder="1.0.0" />
                {errors.version && <p className="text-xs text-red-500">{errors.version.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium">Ref Type</label>
                    <Select defaultValue="branch" onValueChange={(v) => {
                        setValue("refType", v as any)
                        setValue("refName", "")
                    }}>
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="branch">Branch</SelectItem>
                            <SelectItem value="tag">Tag</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium">Select {refType}</label>
                    <Select onValueChange={(v) => setValue("refName", v)}>
                        <SelectTrigger>
                            <SelectValue placeholder={`Select a ${refType}`} />
                        </SelectTrigger>
                        <SelectContent>
                            {refType === "branch"
                                ? branches.map((b) => <SelectItem key={b.name} value={b.name}>{b.name}</SelectItem>)
                                : tags.map((t) => <SelectItem key={t.name} value={t.name}>{t.name}</SelectItem>)
                            }
                        </SelectContent>
                    </Select>
                    {errors.refName && <p className="text-xs text-red-500">{errors.refName.message}</p>}
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium">Changelog</label>
                <textarea
                    {...register("changelog")}
                    className="w-full min-h-[150px] rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    placeholder="What's new in this version?"
                />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Publish Release
            </Button>
        </form>
    )
}
