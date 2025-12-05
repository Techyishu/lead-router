'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Sparkles, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { IndustrySelector } from '@/components/IndustrySelector'
import { FormVariantSelector } from '@/components/FormVariantSelector'
import { IndustryForm } from '@/components/IndustryForm'
import { industryConfigs } from '@/lib/industry-forms'
import { type IndustryType } from '@/lib/schemas'
import { createClient } from '@/lib/supabase-client'

interface TestResult {
  success: boolean
  leadId?: string
  aiScore?: number
  aiTags?: string[]
  aiSuggestions?: string[]
  error?: string
}

function TestFormContent() {
  const searchParams = useSearchParams()
  const workspaceId = searchParams.get('workspace')
  const [mounted, setMounted] = useState(false)
  const [workspaceIdState, setWorkspaceIdState] = useState<string | null>(workspaceId)
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryType | null>(null)
  const [selectedFormVariant, setSelectedFormVariant] = useState<string | null>(null)
  const [testResult, setTestResult] = useState<TestResult | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const loadWorkspaceId = async () => {
      if (workspaceIdState) return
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
            setWorkspaceIdState(workspace.id)
          }
        }
      } catch (err) {
        console.error('Error loading workspace:', err)
      }
    }
    void loadWorkspaceId()
  }, [workspaceIdState])

  const handleIndustrySelect = (industry: IndustryType) => {
    setSelectedIndustry(industry)
    setSelectedFormVariant(null)
    setTestResult(null)
  }

  const handleFormVariantSelect = (variantId: string) => {
    setSelectedFormVariant(variantId)
    setTestResult(null)
  }

  const handleFormSuccess = async () => {
    setLoading(true)
    setTestResult(null)
    
    // Wait a moment for the lead to be created, then fetch results
    setTimeout(async () => {
      try {
        const res = await fetch('/api/leads')
        if (res.ok) {
          const data = await res.json()
          const latestLead = data.leads?.[0] // Get the most recent lead
          if (latestLead) {
            setTestResult({
              success: true,
              leadId: latestLead.id,
              aiScore: latestLead.aiScore,
              aiTags: latestLead.aiTags,
              aiSuggestions: latestLead.aiSuggestions,
            })
          } else {
            setTestResult({
              success: true,
              leadId: 'unknown',
            })
          }
        }
      } catch (error) {
        console.error('Error fetching test results:', error)
        setTestResult({
          success: true,
          error: 'Form submitted but could not fetch results',
        })
      } finally {
        setLoading(false)
      }
    }, 2000)
  }

  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
      </div>
    )
  }

  if (!workspaceIdState) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
        <Card className="max-w-md w-full border border-gray-200 dark:border-gray-800">
          <CardHeader>
            <CardTitle className="text-xl text-gray-900 dark:text-white">Loading Workspace</CardTitle>
            <CardDescription>
              Please wait while we load your workspace information...
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const selectedIndustryConfig = selectedIndustry ? industryConfigs[selectedIndustry as IndustryType] : null
  const selectedVariant = selectedIndustryConfig && selectedFormVariant
    ? selectedIndustryConfig.forms.find((f: { id: string }) => f.id === selectedFormVariant)
    : null

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              🧪 AI Form Test Center
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Test industry-specific AI lead qualification forms and see real-time scoring
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/dashboard/integrations">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Integrations
            </Link>
          </Button>
        </div>

        {/* Test Results Banner */}
        {testResult && (
          <Card className={`border-2 ${
            testResult.success 
              ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950' 
              : 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950'
          }`}>
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                {testResult.success ? (
                  <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="h-6 w-6 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                )}
                <div className="flex-1">
                  <h3 className={`font-semibold mb-2 ${
                    testResult.success 
                      ? 'text-green-900 dark:text-green-100' 
                      : 'text-red-900 dark:text-red-100'
                  }`}>
                    {testResult.success ? '✅ Form Submitted Successfully!' : '❌ Form Submission Failed'}
                  </h3>
                  {testResult.success && testResult.aiScore !== undefined && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-green-800 dark:text-green-200">AI Score:</span>
                        <Badge
                          variant="outline"
                          className={`text-sm font-bold ${
                            testResult.aiScore >= 80
                              ? 'bg-red-100 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-400'
                              : testResult.aiScore >= 50
                                ? 'bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-400'
                                : 'bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-400'
                          }`}
                        >
                          {testResult.aiScore >= 80 ? '🔥 HOT' : testResult.aiScore >= 50 ? '🟡 WARM' : '❄️ COLD'} {testResult.aiScore}/100
                        </Badge>
                      </div>
                      {testResult.aiTags && testResult.aiTags.length > 0 && (
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-medium text-green-800 dark:text-green-200">Tags:</span>
                          {testResult.aiTags.map((tag, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                      {testResult.aiSuggestions && testResult.aiSuggestions.length > 0 && (
                        <div className="mt-3">
                          <span className="text-sm font-medium text-green-800 dark:text-green-200 block mb-2">
                            💬 AI-Generated Reply Suggestions:
                          </span>
                          <div className="space-y-1 bg-white dark:bg-gray-900 rounded p-3 border border-green-200 dark:border-green-800">
                            {testResult.aiSuggestions.map((suggestion, idx) => (
                              <div key={idx} className="text-xs text-gray-700 dark:text-gray-300">
                                {idx + 1}. "{suggestion}"
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {testResult.leadId && (
                        <div className="mt-2 text-xs text-green-700 dark:text-green-300">
                          Lead ID: {testResult.leadId}
                        </div>
                      )}
                    </div>
                  )}
                  {testResult.error && (
                    <p className="text-sm text-red-800 dark:text-red-200">{testResult.error}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 1: Industry Selection */}
        <Card className="border border-gray-200 dark:border-gray-800">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">Step 1: Select Industry</CardTitle>
                <CardDescription>Choose an industry to test its specific form</CardDescription>
              </div>
              <Badge variant="outline" className="flex items-center gap-1">
                <Sparkles className="h-3 w-3" />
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
                <div>
                  <CardTitle className="text-xl">Step 2: Choose Form Variant</CardTitle>
                  <CardDescription>
                    Select which form variant to test for {selectedIndustryConfig.name}
                  </CardDescription>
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

        {/* Step 3: Test Form */}
        {selectedIndustry && selectedFormVariant && selectedVariant && workspaceIdState && (
          <Card className="border border-gray-200 dark:border-gray-800">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl">Step 3: Test the Form</CardTitle>
                  <CardDescription>
                    Fill out the form below to test AI scoring and routing
                  </CardDescription>
                </div>
                <Badge variant="outline" className="flex items-center gap-1">
                  <Sparkles className="h-3 w-3" />
                  AI-Powered
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {loading && (
                <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                  <span className="text-sm text-blue-800 dark:text-blue-200">
                    Processing form submission and fetching AI results...
                  </span>
                </div>
              )}
              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-white dark:bg-gray-900">
                <IndustryForm
                  workspaceId={workspaceIdState}
                  industry={selectedIndustry}
                  formVariant={selectedVariant}
                  onSuccess={handleFormSuccess}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Instructions */}
        {!selectedIndustry && (
          <Card className="border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <Sparkles className="h-5 w-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                    How to Test
                  </h3>
                  <ol className="text-sm text-blue-800 dark:text-blue-200 space-y-1 list-decimal list-inside">
                    <li>Select an industry from the options above</li>
                    <li>Choose a form variant for that industry</li>
                    <li>Fill out the form with test data</li>
                    <li>Submit and see the AI score, tags, and reply suggestions</li>
                    <li>Check your dashboard to see the lead was created and routed correctly</li>
                  </ol>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

export default function TestAIFormPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
          <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
        </div>
      }
    >
      <TestFormContent />
    </Suspense>
  )
}
