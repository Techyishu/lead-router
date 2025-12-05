"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Target, 
  Clock, 
  Mail, 
  Phone,
  ArrowRight,
  Plus,
  Loader2,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Activity,
  Zap,
  BarChart3
} from "lucide-react"
import { NewLeadDialog } from "./NewLeadDialog"
import { LeadDetailModal } from "./LeadDetailModal"
import { formatDistanceToNow } from "date-fns"
import Link from "next/link"

interface Lead {
  id: string
  name: string
  email: string
  phone?: string
  source: string
  campaign?: string | null
  status: "New" | "In Progress" | "Won" | "Lost"
  assignedTo: string
  createdAt: string
  firstContactedAt?: string | null
  ownerId?: string | null
}

export const BentoGrid = () => {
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
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newLeadData.name,
          phone: newLeadData.phone,
          email: newLeadData.email,
          source: newLeadData.source,
        }),
      })
      if (!res.ok) throw new Error("Failed to create lead")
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
      const res = await fetch(`/api/leads/by-id/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })
      if (!res.ok) throw new Error("Failed to update lead")
      await loadLeads()
      if (selectedLead?.id === leadId) {
        setSelectedLead({ ...selectedLead, status: newStatus })
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleReassign = async (leadId: string, newOwnerId: string) => {
    await loadLeads()
    if (selectedLead?.id === leadId) {
      const updatedLead = leads.find((l) => l.id === leadId)
      if (updatedLead) setSelectedLead(updatedLead)
    }
  }

  const handleDeleteLead = async (leadId: string) => {
    try {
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
  const newLeads = leads.filter(l => l.status === "New").length
  const inProgressLeads = leads.filter(l => l.status === "In Progress").length
  const wonLeads = leads.filter(l => l.status === "Won").length
  const lostLeads = leads.filter(l => l.status === "Lost").length
  const conversionRate = totalLeads > 0 ? ((wonLeads / totalLeads) * 100).toFixed(1) : "0"
  const recentLeads = [...leads].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  ).slice(0, 10)

  // Get leads by status for pipeline
  const statusCounts = {
    New: newLeads,
    "In Progress": inProgressLeads,
    Won: wonLeads,
    Lost: lostLeads,
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-600 mt-1">Overview of your leads and performance</p>
        </div>
        <Button
          onClick={() => setDialogOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white"
        >
          <Plus className="mr-2 h-4 w-4" />
          New Lead
        </Button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-sm text-red-800">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 auto-rows-fr">
        {/* Total Leads - Large Card */}
        <Card 
          className="md:col-span-2 lg:col-span-1 border-2 border-gray-200 hover:border-indigo-300 transition-colors bg-gradient-to-br from-indigo-50 to-indigo-100 cursor-pointer"
          onClick={() => window.location.href = "/dashboard/leads"}
        >
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-600">Total Leads</CardTitle>
              <Users className="h-5 w-5 text-indigo-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-gray-900">{totalLeads}</span>
              <Badge variant="outline" className="bg-white">
                <TrendingUp className="h-3 w-3 mr-1 text-green-600" />
                Active
              </Badge>
            </div>
            <p className="text-xs text-gray-600 mt-2">Click to view all leads</p>
          </CardContent>
        </Card>

        {/* Conversion Rate */}
        <Card 
          className="border-2 border-gray-200 hover:border-green-300 transition-colors bg-gradient-to-br from-green-50 to-green-100 cursor-pointer"
          onClick={() => window.location.href = "/dashboard/leads"}
        >
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-600">Conversion Rate</CardTitle>
              <Target className="h-5 w-5 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-gray-900">{conversionRate}%</span>
            </div>
            <p className="text-xs text-gray-600 mt-2">{wonLeads} won out of {totalLeads}</p>
          </CardContent>
        </Card>

        {/* New Leads */}
        <Card 
          className="border-2 border-gray-200 hover:border-blue-300 transition-colors bg-gradient-to-br from-blue-50 to-blue-100 cursor-pointer"
          onClick={() => window.location.href = "/dashboard/leads"}
        >
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-600">New Leads</CardTitle>
              <Zap className="h-5 w-5 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-gray-900">{newLeads}</span>
            </div>
            <p className="text-xs text-gray-600 mt-2">Click to view new leads</p>
          </CardContent>
        </Card>

        {/* In Progress */}
        <Card 
          className="border-2 border-gray-200 hover:border-purple-300 transition-colors bg-gradient-to-br from-purple-50 to-purple-100 cursor-pointer"
          onClick={() => window.location.href = "/dashboard/leads"}
        >
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-600">In Progress</CardTitle>
              <Activity className="h-5 w-5 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-gray-900">{inProgressLeads}</span>
            </div>
            <p className="text-xs text-gray-600 mt-2">Click to view active leads</p>
          </CardContent>
        </Card>

        {/* Pipeline Overview - Large Card */}
        <Card className="md:col-span-2 lg:col-span-2 border-2 border-gray-200 hover:border-indigo-300 transition-colors">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold text-gray-900">Pipeline Overview</CardTitle>
              <BarChart3 className="h-5 w-5 text-gray-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(statusCounts).map(([status, count]) => {
                const colors = {
                  New: "bg-indigo-100 text-indigo-700 border-indigo-200",
                  "In Progress": "bg-purple-100 text-purple-700 border-purple-200",
                  Won: "bg-green-100 text-green-700 border-green-200",
                  Lost: "bg-gray-100 text-gray-700 border-gray-200",
                }
                const icons = {
                  New: <Zap className="h-4 w-4" />,
                  "In Progress": <Activity className="h-4 w-4" />,
                  Won: <CheckCircle2 className="h-4 w-4" />,
                  Lost: <XCircle className="h-4 w-4" />,
                }
                return (
                  <div key={status} className="flex flex-col items-center p-4 rounded-lg bg-gray-50">
                    <div className={`mb-2 p-2 rounded-lg ${colors[status as keyof typeof colors]}`}>
                      {icons[status as keyof typeof icons]}
                    </div>
                    <span className="text-2xl font-bold text-gray-900">{count}</span>
                    <span className="text-xs text-gray-600 mt-1">{status}</span>
                  </div>
                )
              })}
            </div>
            <Button 
              variant="ghost" 
              className="w-full mt-4 text-sm"
              onClick={() => window.location.href = "/dashboard/leads"}
            >
              View Full Pipeline
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>

        {/* Recent Leads - Large Card */}
        <Card className="md:col-span-2 lg:col-span-2 border-2 border-gray-200 hover:border-indigo-300 transition-colors">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold text-gray-900">Recent Leads</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs"
                onClick={(e) => {
                  e.stopPropagation()
                  window.location.href = "/dashboard?view=kanban"
                }}
              >
                View All
                <ArrowRight className="ml-1 h-3 w-3" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-[400px] overflow-y-auto">
              {recentLeads.length > 0 ? (
                recentLeads.map((lead) => {
                  const statusColors = {
                    New: "bg-indigo-100 text-indigo-700 border-indigo-200",
                    "In Progress": "bg-purple-100 text-purple-700 border-purple-200",
                    Won: "bg-green-100 text-green-700 border-green-200",
                    Lost: "bg-gray-100 text-gray-700 border-gray-200",
                  }
                  return (
                    <div
                      key={lead.id}
                      onClick={(e) => {
                        e.stopPropagation()
                        handleLeadClick(lead)
                      }}
                      className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/50 cursor-pointer transition-all group"
                    >
                      <Avatar fallback={lead.name[0]?.toUpperCase() || "?"} className="h-10 w-10 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold text-sm text-gray-900 truncate">{lead.name}</p>
                          <Badge variant="outline" className={`text-xs shrink-0 ${statusColors[lead.status]}`}>
                            {lead.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Mail className="h-3 w-3 text-gray-400 shrink-0" />
                          <p className="text-xs text-gray-600 truncate">{lead.email}</p>
                        </div>
                        {lead.phone && (
                          <div className="flex items-center gap-2 mt-1">
                            <Phone className="h-3 w-3 text-gray-400 shrink-0" />
                            <p className="text-xs text-gray-600 truncate">{lead.phone}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Users className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm">No leads yet</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={(e) => {
                      e.stopPropagation()
                      setDialogOpen(true)
                    }}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add First Lead
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="md:col-span-2 lg:col-span-1 border-2 border-gray-200 hover:border-indigo-300 transition-colors">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-gray-900">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => setDialogOpen(true)}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add New Lead
              </Button>
              <Link href="/dashboard/integrations">
                <Button variant="outline" className="w-full justify-start">
                  <Zap className="mr-2 h-4 w-4" />
                  Setup Integration
                </Button>
              </Link>
              <Link href="/dashboard/salespeople">
                <Button variant="outline" className="w-full justify-start">
                  <Users className="mr-2 h-4 w-4" />
                  Manage Team
                </Button>
              </Link>
              <Link href="/dashboard/email-templates">
                <Button variant="outline" className="w-full justify-start">
                  <Mail className="mr-2 h-4 w-4" />
                  Email Templates
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Activity Feed */}
        <Card className="md:col-span-2 lg:col-span-1 border-2 border-gray-200 hover:border-indigo-300 transition-colors">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-gray-900">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentLeads.slice(0, 3).map((lead) => (
                <div key={lead.id} className="flex items-start gap-3 text-sm">
                  <div className="mt-0.5">
                    <div className="h-2 w-2 rounded-full bg-indigo-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-900 font-medium truncate">{lead.name}</p>
                    <p className="text-xs text-gray-600">
                      {formatDistanceToNow(new Date(lead.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              ))}
              {recentLeads.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">No recent activity</p>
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

