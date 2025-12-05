"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Plus, Clock, Mail, Phone, Loader2, Sparkles, MessageSquare } from "lucide-react"
import { industryConfigs } from "@/lib/industry-forms"
import { NewLeadDialog } from "./NewLeadDialog"
import { LeadDetailModal } from "./LeadDetailModal"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { AlertCircle } from "lucide-react"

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

const sourceColors: Record<string, string> = {
  Website: "bg-blue-50 text-blue-700 border-blue-200",
  "Facebook Ads": "bg-violet-50 text-violet-700 border-violet-200",
  Instagram: "bg-pink-50 text-pink-700 border-pink-200",
  "Google Ads": "bg-green-50 text-green-700 border-green-200",
  LinkedIn: "bg-indigo-50 text-indigo-700 border-indigo-200",
  Referral: "bg-orange-50 text-orange-700 border-orange-200",
  Other: "bg-gray-50 text-gray-700 border-gray-200",
}

export const LeadsBoard = () => {
  const [leads, setLeads] = useState<Lead[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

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

  const columns: Array<"New" | "In Progress" | "Won" | "Lost"> = [
    "New",
    "In Progress",
    "Won",
    "Lost",
  ]

  const getLeadsByStatus = (status: string) => {
    return leads.filter((lead) => lead.status === status)
  }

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
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
        name: newLeadData.name,
        phone: newLeadData.phone,
        email: newLeadData.email,
        source: newLeadData.source,
        notes: newLeadData.notes,
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || "Failed to create lead")
      }

      // Reload from server to keep in sync with assignments/status, etc.
      await loadLeads()
    } catch (err) {
      console.error(err)
      setError(
        err instanceof Error ? err.message : "Failed to create lead"
      )
    }
  }

  const handleStatusChange = async (leadId: string, newStatus: Lead["status"]) => {
    // Optimistic update
    const previousLeads = [...leads]
    setUpdatingId(leadId)
    setLeads((current) =>
      current.map((lead) =>
        lead.id === leadId ? { ...lead, status: newStatus } : lead
      )
    )

    // Update selected lead if it's the one being changed
    if (selectedLead?.id === leadId) {
      setSelectedLead({ ...selectedLead, status: newStatus })
    }

    try {
      const res = await fetch(`/api/leads/by-id/${leadId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || "Failed to update lead")
      }
    } catch (err) {
      console.error(err)
      setError(
        err instanceof Error ? err.message : "Failed to update lead"
      )
      // Revert on error
      setLeads(previousLeads)
    } finally {
      setUpdatingId(null)
    }
  }

  const handleLeadClick = (lead: Lead) => {
    setSelectedLead(lead)
    setDetailModalOpen(true)
  }

  const handleReassign = async (leadId: string, newOwnerId: string) => {
    // Reload leads after reassignment
    await loadLeads()
    // Update selected lead if it's the one being reassigned
    if (selectedLead?.id === leadId) {
      const updatedLead = leads.find((l) => l.id === leadId)
      if (updatedLead) {
        setSelectedLead(updatedLead)
      }
    }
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

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Leads Pipeline</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Manage and track your leads through the sales pipeline
          </p>
        </div>
        <Button
          onClick={() => setDialogOpen(true)}
          className="bg-blue-500 hover:bg-blue-600 text-white"
        >
          <Plus className="mr-2 h-4 w-4" />
          New Lead
        </Button>
      </div>

      {/* Error banner */}
      {error && (
        <div className="px-6 py-3 bg-red-50 dark:bg-red-950 border-b border-red-200 dark:border-red-900 flex items-center gap-2 text-sm text-red-800 dark:text-red-200">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto bg-gray-50 dark:bg-gray-900">
        <div className="flex gap-4 p-6 min-w-max h-full">
          {columns.map((status) => {
            const statusLeads = getLeadsByStatus(status)
            const columnColors = {
              New: "border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950",
              "In Progress": "border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950",
              Won: "border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950",
              Lost: "border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800",
            }
            const badgeColors = {
              New: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-400 dark:border-blue-800",
              "In Progress": "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-400 dark:border-purple-800",
              Won: "bg-green-100 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-400 dark:border-green-800",
              Lost: "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700",
            }

            return (
              <div key={status} className="flex flex-col w-80 shrink-0">
                {/* Column Header */}
                <div
                  className={`flex items-center justify-between px-4 py-3 rounded-t-md border-t-2 ${columnColors[status]}`}
                >
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm">{status}</h3>
                  <Badge 
                    variant="outline" 
                    className={`rounded-full text-xs font-semibold ${badgeColors[status]}`}
                  >
                    {statusLeads.length}
                  </Badge>
                </div>

                {/* Column Content */}
                <ScrollArea className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-b-md border border-t-0 border-gray-200 dark:border-gray-700 p-3">
                  <div className="space-y-3">
                    {statusLeads.map((lead) => (
                      <Card
                        key={lead.id}
                        className="group hover:shadow-md hover:scale-[1.02] transition-all duration-200 cursor-pointer border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"
                        onClick={() => handleLeadClick(lead)}
                      >
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <CardTitle className="text-base font-semibold text-gray-900 dark:text-white">
                                  {lead.name}
                                </CardTitle>
                                {lead.aiScore !== null && lead.aiScore !== undefined && (
                                  <Badge
                                    variant="outline"
                                    className={`text-xs font-semibold ${
                                      lead.aiScore >= 80
                                        ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-400 dark:border-red-800'
                                        : lead.aiScore >= 50
                                          ? 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-400 dark:border-yellow-800'
                                          : 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700'
                                    }`}
                                  >
                                    {lead.aiScore >= 80 ? '🔥' : lead.aiScore >= 50 ? '🟡' : '❄️'} {lead.aiScore}/100
                                  </Badge>
                                )}
                              </div>
                              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                {lead.email}
                              </p>
                              {lead.industry && (
                                <Badge
                                  variant="outline"
                                  className="text-[10px] px-1.5 py-0 h-4 mt-1"
                                >
                                  {industryConfigs[lead.industry as keyof typeof industryConfigs]?.icon || ''} {industryConfigs[lead.industry as keyof typeof industryConfigs]?.name || lead.industry}
                                </Badge>
                              )}
                              {lead.aiTags && lead.aiTags.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {lead.aiTags.slice(0, 3).map((tag, idx) => (
                                    <Badge
                                      key={idx}
                                      variant="outline"
                                      className="text-[10px] px-1.5 py-0 h-4"
                                    >
                                      {tag}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                            </div>
                            <div className="flex flex-col items-end gap-1" onClick={(e) => e.stopPropagation()}>
                            <Avatar
                              fallback={lead.assignedTo}
                              className="h-8 w-8 shrink-0 ring-2 ring-gray-100 group-hover:ring-indigo-200 transition-all"
                            />
                              <Select
                                value={lead.status}
                                onValueChange={(value) =>
                                  void handleStatusChange(
                                    lead.id,
                                    value as Lead["status"]
                                  )
                                }
                              >
                                <SelectTrigger className="h-7 w-28 text-xs">
                                  <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="New">New</SelectItem>
                                  <SelectItem value="In Progress">
                                    In Progress
                                  </SelectItem>
                                  <SelectItem value="Won">Won</SelectItem>
                                  <SelectItem value="Lost">Lost</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          {/* Phone */}
                          {lead.phone && (
                            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                              <Phone className="h-4 w-4 shrink-0 text-gray-400" />
                              <span className="truncate">{lead.phone}</span>
                            </div>
                          )}

                          {/* Form Highlights */}
                          {lead.formAnswers && (() => {
                            const serviceInterested = lead.formAnswers.serviceInterested as string | undefined
                            const budgetRange = lead.formAnswers.budgetRange as string | undefined
                            const timeline = lead.formAnswers.timeline as string | undefined
                            
                            return (
                              <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                                {serviceInterested && (
                                  <div>
                                    <span className="font-medium">Service:</span>{' '}
                                    <span>{serviceInterested}</span>
                                  </div>
                                )}
                                {budgetRange && (
                                  <div>
                                    <span className="font-medium">Budget:</span>{' '}
                                    <span>{budgetRange}</span>
                                  </div>
                                )}
                                {timeline && (
                                  <div>
                                    <span className="font-medium">Timeline:</span>{' '}
                                    <span>{timeline}</span>
                                  </div>
                                )}
                              </div>
                            )
                          })()}

                          {/* AI Suggestions Indicator */}
                          {lead.aiSuggestions && lead.aiSuggestions.length > 0 && (
                            <div className="flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400">
                              <MessageSquare className="h-3.5 w-3.5" />
                              <span>AI replies available</span>
                            </div>
                          )}

                          {/* Footer */}
                          <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-800">
                            <Badge
                              variant="outline"
                              className={`text-xs font-medium ${
                                sourceColors[lead.source] ||
                                sourceColors.Other
                              }`}
                            >
                              {lead.source}
                            </Badge>
                            <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                              <Clock className="h-3.5 w-3.5" />
                              {lead.createdAt}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}

                    {statusLeads.length === 0 && (
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="rounded-full bg-gray-100 dark:bg-gray-800 p-3 mb-3">
                          <Plus className="h-6 w-6 text-gray-400" />
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">No leads yet</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </div>
            )
          })}
        </div>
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

      {/* Loading overlay */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/60 dark:bg-gray-900/60 z-10">
          <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
        </div>
      )}
    </div>
  )
}

