"use client"

import { useEffect, useState } from "react"
import { KPICard } from "./KPICard"
import { ChartCard } from "./ChartCard"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Users,
  Target,
  TrendingUp,
  Activity,
  Mail,
  Phone,
  ArrowRight,
  Plus,
  Loader2,
  AlertCircle,
  Sparkles,
  MessageSquare,
} from "lucide-react"
import { NewLeadDialog } from "./NewLeadDialog"
import { LeadDetailModal } from "./LeadDetailModal"
import { formatDistanceToNow } from "date-fns"

interface Lead {
  id: string
  name: string
  email: string | null
  phone: string | null
  source: string
  campaign: string | null
  status: "New" | "In Progress" | "Won" | "Lost"
  assignedTo: string
  createdAt: string
  firstContactedAt?: string | null
  ownerId?: string | null
  industry?: string | null
  aiScore?: number | null
  aiTags?: string[]
  aiSuggestions?: string[]
  formAnswers?: Record<string, unknown> | null
}

export const DashboardGrid = () => {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [detailModalOpen, setDetailModalOpen] = useState(false)

  const loadLeads = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await fetch("/api/leads")
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || "Failed to load leads")
      }
      const data = (await res.json()) as { leads: Lead[] }
      setLeads(data.leads || [])
    } catch (err) {
      console.error(err)
      setError(err instanceof Error ? err.message : "Failed to load leads")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadLeads()
  }, [])

  const handleAddLead = async (newLeadData: {
    name: string
    phone: string
    email: string
    source: string
    notes: string
  }) => {
    try {
      setError(null)
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newLeadData.name,
          phone: newLeadData.phone,
          email: newLeadData.email,
          source: newLeadData.source,
          // Note: 'notes' parameter is not sent as API doesn't support it
        }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || "Failed to create lead")
      }
      await loadLeads()
    } catch (err) {
      console.error(err)
      setError(err instanceof Error ? err.message : "Failed to create lead")
    }
  }

  const handleLeadClick = (lead: Lead) => {
    setSelectedLead(lead)
    setDetailModalOpen(true)
  }

  const handleStatusChange = async (leadId: string, newStatus: Lead["status"]) => {
    try {
      setError(null)
      const res = await fetch(`/api/leads/by-id/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })
      if (!res.ok) {
        const errorMessage = res.statusText || "Failed to update lead status"
        console.error(`Failed to update lead: ${res.status} ${errorMessage}`)
        setError(errorMessage)
        return
      }
      setError(null)
      await loadLeads()
      if (selectedLead?.id === leadId) {
        setSelectedLead({ ...selectedLead, status: newStatus })
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to update lead status"
      console.error(err)
      setError(errorMessage)
    }
  }

  const handleReassign = async (leadId: string, newOwnerId: string) => {
    await loadLeads()
    // Wait for next render cycle to ensure leads state is updated
    setTimeout(() => {
      if (selectedLead?.id === leadId) {
        setLeads((currentLeads) => {
          const updatedLead = currentLeads.find((l) => l.id === leadId)
          if (updatedLead) setSelectedLead(updatedLead)
          return currentLeads
        })
      }
    }, 0)
  }

  const handleDeleteLead = async (leadId: string) => {
    try {
      setError(null)
      await loadLeads()
      // Close modal if the deleted lead was selected
      if (selectedLead?.id === leadId) {
        setDetailModalOpen(false)
        setSelectedLead(null)
      }
    } catch (err) {
      console.error("Error reloading leads after delete:", err)
    }
  }

  // Calculate stats
  const totalLeads = leads.length
  const newLeads = leads.filter((l) => l.status === "New").length
  const inProgressLeads = leads.filter((l) => l.status === "In Progress").length
  const wonLeads = leads.filter((l) => l.status === "Won").length
  const conversionRate =
    totalLeads > 0 ? ((wonLeads / totalLeads) * 100).toFixed(1) : "0"
  
  // AI Stats
  const aiScoredLeads = leads.filter((l) => l.aiScore !== null && l.aiScore !== undefined).length
  const hotLeads = leads.filter((l) => (l.aiScore ?? 0) >= 80).length
  const warmLeads = leads.filter((l) => {
    const score = l.aiScore ?? 0
    return score >= 50 && score < 80
  }).length
  const leadsWithSuggestions = leads.filter((l) => l.aiSuggestions && l.aiSuggestions.length > 0).length
  
  const recentLeads = [...leads]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Error banner */}
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-900 rounded-md flex items-center gap-2 text-sm text-red-800 dark:text-red-200">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="Total Leads"
          value={totalLeads}
          icon={<Users className="h-5 w-5" />}
          onClick={() => (window.location.href = "/dashboard/leads")}
        />
        <KPICard
          title="🔥 Hot Leads (AI)"
          value={hotLeads}
          icon={<Sparkles className="h-5 w-5" />}
          onClick={() => (window.location.href = "/dashboard/leads")}
          subtitle={`${aiScoredLeads} AI-scored`}
        />
        <KPICard
          title="AI Reply Suggestions"
          value={leadsWithSuggestions}
          icon={<MessageSquare className="h-5 w-5" />}
          onClick={() => (window.location.href = "/dashboard/leads")}
          subtitle="Ready to send"
        />
        <KPICard
          title="Conversion Rate"
          value={`${conversionRate}%`}
          icon={<Target className="h-5 w-5" />}
        />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {/* Pipeline Overview */}
        <ChartCard
          title="Pipeline"
          className="md:col-span-2 lg:col-span-3 xl:col-span-2"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "New", value: newLeads, color: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-400" },
              { label: "In Progress", value: inProgressLeads, color: "bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-400" },
              { label: "Won", value: wonLeads, color: "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400" },
              { label: "Lost", value: leads.filter((l) => l.status === "Lost").length, color: "bg-gray-50 text-gray-700 dark:bg-gray-800 dark:text-gray-400" },
            ].map((item) => (
              <div
                key={item.label}
                className="flex flex-col items-center p-4 rounded-md bg-gray-50 dark:bg-gray-800"
              >
                <span className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {item.value}
                </span>
                <span className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
          <Button
            variant="ghost"
            className="w-full mt-4 text-sm"
            onClick={() => (window.location.href = "/dashboard/leads")}
          >
            View Full Pipeline
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </ChartCard>

        {/* Recent Leads */}
        <ChartCard
          title="Recent Leads"
          className="md:col-span-2 lg:col-span-3 xl:col-span-2"
          action={
            <Button
              variant="ghost"
              size="sm"
              className="text-xs"
              onClick={() => (window.location.href = "/dashboard/leads")}
            >
              View All
              <ArrowRight className="ml-1 h-3 w-3" />
            </Button>
          }
        >
          <div className="space-y-3 max-h-[400px] overflow-y-auto">
            {recentLeads.length > 0 ? (
              recentLeads.map((lead) => {
                const statusColors = {
                  New: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-400 dark:border-blue-800",
                  "In Progress": "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-400 dark:border-purple-800",
                  Won: "bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-400 dark:border-green-800",
                  Lost: "bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700",
                }
                return (
                  <div
                    key={lead.id}
                    onClick={() => handleLeadClick(lead)}
                    className="flex items-center gap-3 p-3 rounded-md border border-gray-200 dark:border-gray-800 hover:border-blue-300 dark:hover:border-blue-700 hover:bg-blue-50/50 dark:hover:bg-blue-950/50 cursor-pointer transition-all"
                  >
                    <Avatar
                      fallback={lead.name[0]?.toUpperCase() || "?"}
                      className="h-10 w-10 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium text-sm text-gray-900 dark:text-white truncate">
                          {lead.name}
                        </p>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {lead.aiScore !== null && lead.aiScore !== undefined && (
                            <Badge
                              variant="outline"
                              className={`text-[10px] px-1.5 py-0 ${
                                lead.aiScore >= 80
                                  ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-400'
                                  : lead.aiScore >= 50
                                    ? 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-400'
                                    : 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-400'
                              }`}
                            >
                              {lead.aiScore >= 80 ? '🔥' : lead.aiScore >= 50 ? '🟡' : '❄️'} {lead.aiScore}
                            </Badge>
                          )}
                          <Badge
                            variant="outline"
                            className={`text-xs shrink-0 ${statusColors[lead.status]}`}
                          >
                            {lead.status}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Mail className="h-3 w-3 text-gray-400 shrink-0" />
                        <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                          {lead.email}
                        </p>
                        {lead.aiSuggestions && lead.aiSuggestions.length > 0 && (
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 ml-auto bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-400">
                            💬 AI Replies
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <Users className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                <p className="text-sm">No leads yet</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => setDialogOpen(true)}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add First Lead
                </Button>
              </div>
            )}
          </div>
        </ChartCard>

        {/* AI Features Card */}
        <Card className="md:col-span-1 lg:col-span-1 xl:col-span-2 border border-purple-200 dark:border-purple-800 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950 dark:to-blue-950 hover:shadow-md transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              <CardTitle className="text-base font-semibold text-gray-900 dark:text-white">
                AI Features
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-6 pt-0">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-900 rounded-md border border-purple-200 dark:border-purple-800">
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">AI Lead Scoring</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">{aiScoredLeads} leads scored</p>
                </div>
                <Badge className="bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300">
                  {hotLeads} 🔥 Hot
                </Badge>
              </div>
              <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-900 rounded-md border border-blue-200 dark:border-blue-800">
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">AI Reply Suggestions</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">{leadsWithSuggestions} leads with suggestions</p>
                </div>
                <MessageSquare className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <Button
                variant="outline"
                className="w-full justify-start border-purple-200 dark:border-purple-800"
                onClick={() => (window.location.href = "/dashboard/integrations")}
              >
                <Sparkles className="mr-2 h-4 w-4" />
                Setup AI Smart Form
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="md:col-span-1 lg:col-span-1 xl:col-span-2 border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:shadow-md transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-gray-900 dark:text-white">
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-0">
            <div className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => setDialogOpen(true)}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add New Lead
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => (window.location.href = "/dashboard/salespeople")}
              >
                <Users className="mr-2 h-4 w-4" />
                Manage Team
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => (window.location.href = "/dashboard/email-templates")}
              >
                <Mail className="mr-2 h-4 w-4" />
                Email Templates
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Activity Feed */}
        <Card className="md:col-span-1 lg:col-span-1 xl:col-span-2 border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:shadow-md transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-gray-900 dark:text-white">
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-0">
            <div className="space-y-3">
              {recentLeads.slice(0, 3).map((lead) => (
                <div key={lead.id} className="flex items-start gap-3 text-sm">
                  <div className="mt-0.5">
                    <div className="h-2 w-2 rounded-full bg-blue-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-900 dark:text-white font-medium truncate">
                      {lead.name}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {formatDistanceToNow(new Date(lead.createdAt), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                </div>
              ))}
              {recentLeads.length === 0 && (
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                  No recent activity
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* New Lead Dialog */}
      <NewLeadDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onAddLead={handleAddLead}
      />

      {/* Lead Detail Modal */}
      <LeadDetailModal
        lead={selectedLead}
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        onStatusChange={handleStatusChange}
        onReassign={handleReassign}
        onDelete={handleDeleteLead}
      />
    </div>
  )
}

