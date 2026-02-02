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
import { createProduct } from "@/app/app/products/actions"
import { Loader2 } from "lucide-react"

const formSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    description: z.string().optional(),
    slug: z.string().min(2, "Slug must be at least 2 characters").regex(/^[a-z0-9-]+$/, "Slug must only contain lowercase letters, numbers, and hyphens"),
    repoId: z.string().min(1, "Please select a repository"),
    visibility: z.enum(["PUBLIC", "PRIVATE", "INVITE_ONLY"]),
    licenseType: z.string().optional(),
})

export function NewProductForm({ repos }: { repos: any[] }) {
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
            visibility: "PRIVATE",
        }
    })

    // Update name and slug when repo is selected if empty
    const onRepoChange = (repoId: string) => {
        const repo = repos.find(r => r.id.toString() === repoId)
        if (repo) {
            setValue("name", repo.name)
            setValue("slug", repo.name.toLowerCase().replace(/[^a-z0-9]/g, "-"))
            setValue("repoId", repoId)
        }
    }

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        setLoading(true)
        setError(null)

        // Find selected repo info
        const repo = repos.find(r => r.id.toString() === values.repoId)

        try {
            const result = await createProduct({
                ...values,
                repoId: parseInt(values.repoId),
                repoName: repo.full_name
            })

            if (result.success) {
                router.push(`/app/products/${result.productId}`)
            } else {
                setError(result.error || "Failed to create product")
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
                <label className="text-sm font-medium">Select Repository</label>
                <Select onValueChange={onRepoChange}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select a GitHub repository" />
                    </SelectTrigger>
                    <SelectContent>
                        {repos.map((repo) => (
                            <SelectItem key={repo.id} value={repo.id.toString()}>
                                {repo.full_name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                {errors.repoId && <p className="text-xs text-red-500">{errors.repoId.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium">Product Name</label>
                    <Input {...register("name")} placeholder="My Awesome Tool" />
                    {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium">Slug</label>
                    <Input {...register("slug")} placeholder="my-awesome-tool" />
                    {errors.slug && <p className="text-xs text-red-500">{errors.slug.message}</p>}
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <textarea
                    {...register("description")}
                    className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    placeholder="What is this product about?"
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium">Visibility</label>
                    <Select defaultValue="PRIVATE" onValueChange={(v) => setValue("visibility", v as any)}>
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="PUBLIC">Public</SelectItem>
                            <SelectItem value="PRIVATE">Private</SelectItem>
                            <SelectItem value="INVITE_ONLY">Invite Only</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium">License Type</label>
                    <Input {...register("licenseType")} placeholder="Single Project, Personal, etc." />
                </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Product
            </Button>
        </form>
    )
}
