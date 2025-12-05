'use client'

import { useState, useEffect } from 'react'
import { Sidebar } from '@/components/dashboard/Sidebar'
import { Topbar } from '@/components/dashboard/Topbar'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { createClient } from '@/lib/supabase-client'
import { Copy, Check, AlertCircle, CheckCircle2, Sparkles, ArrowRight, FlaskConical } from 'lucide-react'
import Link from 'next/link'
import { IndustrySelector } from '@/components/IndustrySelector'
import { FormVariantSelector } from '@/components/FormVariantSelector'
import { IndustryForm } from '@/components/IndustryForm'
import { industryConfigs, type IndustryType } from '@/lib/industry-forms'

export default function IntegrationsPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    // Set loading to false after component mounts
    setLoading(false)
  }, [])

  const handleCopyApiKey = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(text)
      setTimeout(() => setCopiedKey(null), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const [workspaceId, setWorkspaceId] = useState<string | null>(null)
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryType | null>(null)
  const [selectedFormVariant, setSelectedFormVariant] = useState<string | null>(null)
  
  useEffect(() => {
    const loadWorkspaceId = async () => {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          const { data: workspace } = await supabase
        .from('workspaces')
        .select('id')
        .eq('owner', user.id)
        .maybeSingle()
          if (workspace) {
            setWorkspaceId(workspace.id)
          }
        }
      } catch (err) {
        console.error('Error loading workspace:', err)
      }
    }
    void loadWorkspaceId()
  }, [])

  const handleIndustrySelect = (industry: IndustryType) => {
    setSelectedIndustry(industry)
    setSelectedFormVariant(null) // Reset form variant when industry changes
  }

  const handleFormVariantSelect = (variantId: string) => {
    setSelectedFormVariant(variantId)
  }

  const getAIFormEmbedCode = () => {
    if (!workspaceId || !selectedIndustry || !selectedFormVariant) return ''
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'YOUR_DOMAIN'
    return `<div id="ai-lead-form-container"></div>
<script>
  (function() {
    const container = document.getElementById('ai-lead-form-container');
    if (!container) return;
    
    const script = document.createElement('script');
    script.src = '${baseUrl}/ai-form.js';
    script.setAttribute('data-workspace-id', '${workspaceId}');
    script.setAttribute('data-industry', '${selectedIndustry}');
    script.setAttribute('data-form-variant', '${selectedFormVariant}');
    script.async = true;
    document.head.appendChild(script);
  })();
</script>`
  }
  const aiFormEmbedCode = getAIFormEmbedCode()

  const selectedIndustryConfig = selectedIndustry ? industryConfigs[selectedIndustry] : null
  const selectedVariant = selectedIndustryConfig && selectedFormVariant
    ? selectedIndustryConfig.forms.find(f => f.id === selectedFormVariant)
    : null

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-gray-500 dark:text-gray-400">Loading...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0">
        <Sidebar />
      </aside>

      {/* Mobile Sidebar */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="p-0 w-64">
          <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
          <Sidebar isMobile onClose={() => setMobileMenuOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <div className="flex flex-col flex-1 overflow-hidden">
        <Topbar onMenuClick={() => setMobileMenuOpen(true)} />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">AI Smart Forms</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Industry-specific lead qualification forms for high-value SMBs - instant AI scoring and smart routing
                </p>
              </div>
              {workspaceId && (
                <Button asChild variant="outline" className="flex items-center gap-2">
                  <Link href={`/test-ai-form?workspace=${workspaceId}`}>
                    <FlaskConical className="h-4 w-4" />
                    Test AI Form
                  </Link>
                </Button>
              )}
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-900 p-4 flex items-center gap-2 text-sm text-red-800 dark:text-red-200">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-900 p-4 flex items-center gap-2 text-sm text-green-800 dark:text-green-200">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}


            {/* Step 1: Industry Selection */}
            <Card className="border border-gray-200 dark:border-gray-800">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-950">
                      <Sparkles className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">Step 1: Select Your Industry</CardTitle>
                      <CardDescription>Choose your business type to see industry-specific forms</CardDescription>
                    </div>
                  </div>
                  <Badge variant="default" className="bg-purple-600">
                    High-Value SMBs
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <IndustrySelector
                  selectedIndustry={selectedIndustry}
                  onSelect={handleIndustrySelect}
                />
              </CardContent>
            </Card>

            {/* Step 2: Form Variant Selection */}
            {selectedIndustry && selectedIndustryConfig && (
              <Card className="border border-gray-200 dark:border-gray-800">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950">
                        <ArrowRight className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <CardTitle className="text-xl">Step 2: Choose Form Variant</CardTitle>
                        <CardDescription>
                          Select the form that best matches your lead qualification needs
                        </CardDescription>
                      </div>
                    </div>
                    <Badge variant="outline" className="flex items-center gap-1">
                      <span className="text-lg">{selectedIndustryConfig.icon}</span>
                      <span>{selectedIndustryConfig.name}</span>
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <FormVariantSelector
                    variants={selectedIndustryConfig.forms}
                    selectedVariant={selectedFormVariant}
                    onSelect={handleFormVariantSelect}
                  />
                </CardContent>
              </Card>
            )}

            {/* Step 3: Form Preview & Embed Code */}
            {selectedIndustry && selectedFormVariant && selectedVariant && workspaceId && (
              <>
                {/* Form Preview */}
                <Card className="border border-gray-200 dark:border-gray-800">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-950">
                          <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
                        </div>
                      <div>
                          <CardTitle className="text-xl">Step 3: Preview & Embed</CardTitle>
                          <CardDescription>Test your form and get the embed code</CardDescription>
                        </div>
                      </div>
                      <Badge variant="outline" className="flex items-center gap-1">
                        <Sparkles className="h-3 w-3" />
                        <span>AI-Powered</span>
                      </Badge>
                      </div>
                          </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="rounded-lg bg-purple-50 dark:bg-purple-950 border border-purple-200 dark:border-purple-900 p-4">
                      <p className="text-sm font-semibold text-purple-900 dark:text-purple-100 mb-2">
                        ✨ AI-Powered Lead Scoring & Qualification
                      </p>
                      <ul className="text-xs text-purple-800 dark:text-purple-200 space-y-1 list-disc list-inside">
                        <li>Instant AI lead scoring (0-100) based on budget, timeline, and intent</li>
                        <li>Automatic smart routing: Hot leads → Best salesperson, Cold leads → Nurture queue</li>
                        <li>3 AI-generated personalized WhatsApp first messages per lead</li>
                        <li>Real-time qualification with tags (hot/warm/cold, budget-aware, urgent, etc.)</li>
                        <li>Enhanced notifications with AI insights</li>
                      </ul>
                      </div>

                    {/* Test Form Button */}
                    <div className="rounded-lg bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-900 p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-yellow-900 dark:text-yellow-100 mb-1">
                            🧪 Test Your Form
                          </p>
                          <p className="text-xs text-yellow-800 dark:text-yellow-200">
                            Open the full test page to see AI scoring results in real-time
                          </p>
                        </div>
                        <Button asChild variant="outline" className="shrink-0">
                          <Link href={`/test-ai-form?workspace=${workspaceId}`} target="_blank">
                            <FlaskConical className="mr-2 h-4 w-4" />
                            Open Test Page
                          </Link>
                        </Button>
                      </div>
                    </div>

                    {/* Form Preview */}
                    <div>
                      <Label className="text-sm font-semibold mb-2 block">Form Preview</Label>
                      <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-4 bg-gray-50 dark:bg-gray-900">
                        <IndustryForm
                          workspaceId={workspaceId}
                          industry={selectedIndustry}
                          formVariant={selectedVariant}
                          onSuccess={() => {
                            setSuccess('Form submitted successfully! Check your dashboard for the lead.')
                            setTimeout(() => setSuccess(null), 5000)
                          }}
                        />
                      </div>
                    </div>

                    {/* Embed Code */}
                      <div>
                      <Label className="text-sm font-semibold mb-2 block">Embed Code</Label>
                      <div className="relative">
                        <Textarea
                          value={aiFormEmbedCode}
                            readOnly
                          className="font-mono text-sm pr-10 min-h-[120px]"
                          />
                          <Button
                            size="icon"
                            variant="outline"
                          className="absolute right-2 top-2"
                          onClick={() => handleCopyApiKey(aiFormEmbedCode)}
                          disabled={!aiFormEmbedCode}
                          >
                          {copiedKey === aiFormEmbedCode ? (
                              <Check className="h-4 w-4" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                        Copy this code and paste it into your website HTML
                      </p>
                      </div>

                    <div className="rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-900 p-4 space-y-2">
                      <p className="text-sm font-semibold text-blue-900 dark:text-blue-100">How it works:</p>
                      <ul className="text-xs text-blue-800 dark:text-blue-200 space-y-1 list-disc list-inside">
                        <li>Embed the code anywhere on your website</li>
                        <li>Visitors fill out the industry-specific AI-powered form</li>
                        <li>AI instantly scores the lead (0-100) and generates personalized messages</li>
                        <li>Hot leads (80+) are assigned to your best salesperson with WhatsApp + Email notifications</li>
                        <li>Warm leads (50-79) get normal round-robin assignment</li>
                        <li>Cold leads (&lt;50) go to nurture queue (email only)</li>
                      </ul>
                      </div>
                  </CardContent>
                </Card>
                        </>
                      )}

            {!workspaceId && (
              <Card className="border border-gray-200 dark:border-gray-800">
                <CardContent className="pt-6">
                  <div className="text-center py-4">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Loading workspace...
                    </p>
                  </div>
              </CardContent>
            </Card>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
