"use client"

import { motion } from "framer-motion"
import { Github, Shield, Zap, Key, Download, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { LoginButton } from "@/components/login-button"
import Link from "next/link"

const features = [
  {
    icon: <Github className="w-6 h-6" />,
    title: "GitHub-native",
    description: "Connect your existing repositories in seconds. No complex setup required."
  },
  {
    icon: <Zap className="w-6 h-6" />,
    title: "Versioned releases",
    description: "Manage multiple versions and changelogs with a developer-first interface."
  },
  {
    icon: <Key className="w-6 h-6" />,
    title: "License control",
    description: "Generate and manage license keys for your users automatically."
  },
  {
    icon: <Download className="w-6 h-6" />,
    title: "Update delivery",
    description: "Secure, signed download links for your releases via AWS S3."
  }
]

const steps = [
  {
    number: "01",
    title: "Connect Repo",
    description: "Link your GitHub repository to Artifact."
  },
  {
    number: "02",
    title: "Create Release",
    description: "Tag a commit and generate a secure snapshot."
  },
  {
    number: "03",
    title: "Grant Access",
    description: "Approve users to download your releases."
  }
]

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Sticky Navbar */}
      <header className="sticky top-0 z-50 w-full glass">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center">
              <Shield className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">Artifact</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/product/demo" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors hidden sm:block">
              View Example
            </Link>
            <LoginButton />
          </div>
        </div>
      </header>

      <main className="flex-grow">
        {/* Hero Section */}
        <section className="py-24 px-4 overflow-hidden">
          <div className="container mx-auto text-center relative">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter mb-6">
                The developer-first <br />
                <span className="gradient-text">monetization platform</span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
                Manage paid-style releases with licensing, versioning, and secure update delivery for your GitHub repositories.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <LoginButton />
                <Button variant="outline" size="lg" asChild>
                  <Link href="/product/demo">
                    View Example Product <ArrowRight className="ml-2 w-4 h-4" />
                  </Link>
                </Button>
              </div>
            </motion.div>

            {/* Subtle background glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-96 bg-brand/10 blur-[120px] -z-10 rounded-full" />
          </div>
        </section>

        {/* Feature Grid */}
        <section className="py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="p-6 rounded-2xl border border-border bg-background hover:shadow-lg transition-shadow"
                >
                  <div className="w-12 h-12 bg-brand/10 rounded-xl flex items-center justify-center text-brand mb-4">
                    {feature.icon}
                  </div>
                  <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="py-24 px-4">
          <div className="container mx-auto max-w-4xl text-center">
            <h2 className="text-3xl font-bold mb-16">How it works</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
              {steps.map((step, index) => (
                <div key={index} className="flex flex-col items-center">
                  <div className="text-4xl font-black text-muted/20 mb-4">{step.number}</div>
                  <h3 className="text-xl font-bold mb-2">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="py-12 border-t border-border">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2 opacity-50">
            <Shield className="w-5 h-5" />
            <span className="font-semibold">Artifact</span>
          </div>
          <div className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Artifact. Built for developers.
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="#" className="hover:text-foreground transition-colors">Twitter</Link>
            <Link href="#" className="hover:text-foreground transition-colors">Docs</Link>
            <Link href="#" className="hover:text-foreground transition-colors">Privacy</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
