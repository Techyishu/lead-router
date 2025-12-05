"use client"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Mail,
  Phone,
  Clock,
  MessageSquare,
  User,
  Send,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Copy,
  Trash2,
} from "lucide-react"
import { createClient } from "@/lib/supabase-client"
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
  aiScore?: number | null
  aiTags?: string[]
  aiSuggestions?: string[]
  formAnswers?: Record<string, unknown> | null
}

interface Note {
  id: string
  note: string
  created_at: string
  user_id: string
  profiles: {
    id: string
    name: string | null
    email: string | null
  } | null
}

interface Activity {
  id: string
  activity_type: string
  description: string
  metadata: unknown
  created_at: string
  user_id: string
  profiles: {
    id: string
    name: string | null
    email: string | null
  } | null
}

interface EmailTemplate {
  id: string
  name: string
  subject: string
  body: string
  is_default: boolean
}

interface Salesperson {
  id: string
  name: string
  email: string | null
}

interface LeadDetailModalProps {
  lead: Lead | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onStatusChange: (leadId: string, newStatus: Lead["status"]) => void
  onReassign?: (leadId: string, newOwnerId: string) => void
  onDelete?: (leadId: string) => void
}

export const LeadDetailModal = ({
  lead,
  open,
  onOpenChange,
  onStatusChange,
  onReassign,
  onDelete,
}: LeadDetailModalProps) => {
  const [notes, setNotes] = useState<Note[]>([])
  const [activities, setActivities] = useState<Activity[]>([])
  const [salespeople, setSalespeople] = useState<Salesperson[]>([])
  const [templates, setTemplates] = useState<EmailTemplate[]>([])
  const [loading, setLoading] = useState(false)
  const [notesLoading, setNotesLoading] = useState(false)
  const [sendingEmail, setSendingEmail] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Form states
  const [newNote, setNewNote] = useState("")
  const [selectedTemplate, setSelectedTemplate] = useState<string>("")
  const [emailSubject, setEmailSubject] = useState("")
  const [emailBody, setEmailBody] = useState("")
  const [showEmailForm, setShowEmailForm] = useState(false)
  const [copiedSuggestion, setCopiedSuggestion] = useState<string | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (open && lead) {
      loadLeadData()
    } else {
      // Reset form states when modal closes
      setNewNote("")
      setSelectedTemplate("")
      setEmailSubject("")
      setEmailBody("")
      setShowEmailForm(false)
      setNotes([])
      setActivities([])
    }
  }, [open, lead])

  const loadLeadData = async () => {
    if (!lead) return

    setLoading(true)
    setError(null)

    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setError("Not authenticated")
        setLoading(false)
        return
      }

      // Load full lead data with AI fields
      const leadRes = await fetch(`/api/leads`)
      if (leadRes.ok) {
        const leadsData = await leadRes.json()
        const fullLead = leadsData.leads?.find((l: Lead) => l.id === lead.id)
        if (fullLead) {
          // Update lead with AI data
          Object.assign(lead, {
            aiScore: fullLead.aiScore,
            aiTags: fullLead.aiTags,
            aiSuggestions: fullLead.aiSuggestions,
            formAnswers: fullLead.formAnswers,
          })
        }
      }

      // Load notes
      const notesRes = await fetch(`/api/leads/by-id/${lead.id}/notes`)
      if (notesRes.ok) {
        const notesData = await notesRes.json()
        setNotes(notesData.notes || [])
      }

      // Load activities
      const activitiesRes = await fetch(`/api/leads/by-id/${lead.id}/activities`)
      if (activitiesRes.ok) {
        const activitiesData = await activitiesRes.json()
        setActivities(activitiesData.activities || [])
      }

      // Load salespeople for reassignment
      const { data: workspace } = await supabase
        .from("workspaces")
        .select("id")
        .eq("owner", user.id)
        .maybeSingle()

      if (workspace) {
        const { data: salespeopleData } = await supabase
          .from("salespeople")
          .select("id, name, email")
          .eq("workspace_id", workspace.id)
          .order("name")

        setSalespeople(salespeopleData || [])
      }

      // Load email templates
      const templatesRes = await fetch("/api/email-templates")
      if (templatesRes.ok) {
        const templatesData = await templatesRes.json()
        setTemplates(templatesData.templates || [])
      }
    } catch (err) {
      console.error("Error loading lead data:", err)
      setError("Failed to load lead data")
    } finally {
      setLoading(false)
    }
  }

  const handleAddNote = async () => {
    if (!lead || !newNote.trim()) return

    setNotesLoading(true)
    setError(null)

    try {
      const res = await fetch(`/api/leads/by-id/${lead.id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: newNote }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || "Failed to add note")
      }

      const data = await res.json()
      setNotes([data.note, ...notes])
      setNewNote("")
      setSuccess("Note added successfully")
      setTimeout(() => setSuccess(null), 3000)

      // Reload activities to show new note activity
      const activitiesRes = await fetch(`/api/leads/by-id/${lead.id}/activities`)
      if (activitiesRes.ok) {
        const activitiesData = await activitiesRes.json()
        setActivities(activitiesData.activities || [])
      }
    } catch (err) {
      console.error("Error adding note:", err)
      setError(err instanceof Error ? err.message : "Failed to add note")
    } finally {
      setNotesLoading(false)
    }
  }

  const handleTemplateSelect = (templateId: string) => {
    const template = templates.find((t) => t.id === templateId)
    if (template) {
      setSelectedTemplate(templateId)
      setEmailSubject(template.subject)
      // Replace template variables
      let body = template.body
      if (lead) {
        body = body.replace(/\{\{name\}\}/g, lead.name || "")
        body = body.replace(/\{\{email\}\}/g, lead.email || "")
        body = body.replace(/\{\{phone\}\}/g, lead.phone || "")
      }
      setEmailBody(body)
      setShowEmailForm(true)
    }
  }

  const handleSendEmail = async () => {
    if (!lead || !lead.email || !emailSubject || !emailBody) return

    setSendingEmail(true)
    setError(null)

    try {
      const res = await fetch(`/api/leads/by-id/${lead.id}/send-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: lead.email,
          subject: emailSubject,
          body: emailBody,
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || "Failed to send email")
      }

      setSuccess("Email sent successfully")
      setShowEmailForm(false)
      setEmailSubject("")
      setEmailBody("")
      setSelectedTemplate("")
      setTimeout(() => setSuccess(null), 3000)

      // Reload activities
      const activitiesRes = await fetch(`/api/leads/by-id/${lead.id}/activities`)
      if (activitiesRes.ok) {
        const activitiesData = await activitiesRes.json()
        setActivities(activitiesData.activities || [])
      }
    } catch (err) {
      console.error("Error sending email:", err)
      setError(err instanceof Error ? err.message : "Failed to send email")
    } finally {
      setSendingEmail(false)
    }
  }

  const handleReassign = async (newOwnerId: string) => {
    if (!lead || !onReassign) return

    try {
      const res = await fetch(`/api/leads/by-id/${lead.id}/reassign`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ owner_id: newOwnerId }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || "Failed to reassign")
      }

      onReassign(lead.id, newOwnerId)
      setSuccess("Lead reassigned successfully")
      setTimeout(() => setSuccess(null), 3000)

      // Reload activities
      const activitiesRes = await fetch(`/api/leads/by-id/${lead.id}/activities`)
      if (activitiesRes.ok) {
        const activitiesData = await activitiesRes.json()
        setActivities(activitiesData.activities || [])
      }
    } catch (err) {
      console.error("Error reassigning:", err)
      setError(err instanceof Error ? err.message : "Failed to reassign")
    }
  }

  const calculateResponseTime = () => {
    if (!lead || !lead.firstContactedAt) return null

    const created = new Date(lead.createdAt)
    const contacted = new Date(lead.firstContactedAt)
    const diffMs = contacted.getTime() - created.getTime()
    const diffMins = Math.floor(diffMs / 60000)

    if (diffMins < 1) return "Less than 1 minute"
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? "s" : ""}`
    const hours = Math.floor(diffMins / 60)
    return `${hours} hour${hours > 1 ? "s" : ""}`
  }

  const handleDelete = async () => {
    if (!lead || !onDelete) return

    setDeleting(true)
    setError(null)

    try {
      const res = await fetch(`/api/leads/by-id/${lead.id}`, {
        method: "DELETE",
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || "Failed to delete lead")
      }

      setDeleteDialogOpen(false)
      onOpenChange(false)
      onDelete(lead.id)
    } catch (err) {
      console.error("Error deleting lead:", err)
      setError(err instanceof Error ? err.message : "Failed to delete lead")
    } finally {
      setDeleting(false)
    }
  }

  if (!lead) return null

  const responseTime = calculateResponseTime()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <DialogTitle className="text-2xl">{lead.name}</DialogTitle>
              <DialogDescription>Lead details and activity</DialogDescription>
            </div>
            {onDelete && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setDeleteDialogOpen(true)}
                className="ml-4"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            )}
          </div>
        </DialogHeader>

        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-3 flex items-center gap-2 text-sm text-red-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="rounded-lg bg-green-50 border border-green-200 p-3 flex items-center gap-2 text-sm text-green-800">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Lead Info */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-3">
                <div>
                  <Label className="text-xs text-gray-500">Status</Label>
                  <Select
                    value={lead.status}
                    onValueChange={(value) =>
                      onStatusChange(lead.id, value as Lead["status"])
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="New">New</SelectItem>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="Won">Won</SelectItem>
                      <SelectItem value="Lost">Lost</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-xs text-gray-500">Assigned To</Label>
                  {onReassign && salespeople.length > 0 ? (
                    <Select
                      value={lead.ownerId || ""}
                      onValueChange={handleReassign}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Unassigned" />
                      </SelectTrigger>
                      <SelectContent>
                        {salespeople.map((sp) => (
                          <SelectItem key={sp.id} value={sp.id}>
                            {sp.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <div className="flex items-center gap-2 mt-1">
                      <Avatar fallback={lead.assignedTo} className="h-6 w-6" />
                      <span className="text-sm">{lead.assignedTo}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <Label className="text-xs text-gray-500">Contact Info</Label>
                  <div className="space-y-2 mt-1">
                    {lead.email && (
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="h-4 w-4 text-gray-400" />
                        <a
                          href={`mailto:${lead.email}`}
                          className="text-indigo-600 hover:underline"
                        >
                          {lead.email}
                        </a>
                      </div>
                    )}
                    {lead.phone && (
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="h-4 w-4 text-gray-400" />
                        <a
                          href={`tel:${lead.phone}`}
                          className="text-indigo-600 hover:underline"
                        >
                          {lead.phone}
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <Label className="text-xs text-gray-500">Source</Label>
                  <Badge variant="outline" className="mt-1">
                    {lead.source}
                  </Badge>
                  {lead.campaign && (
                    <p className="text-xs text-gray-500 mt-1">
                      Campaign: {lead.campaign}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* AI Score & Tags */}
            {lead.aiScore !== null && lead.aiScore !== undefined && (
              <div className="rounded-lg bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-950 dark:to-blue-950 border border-purple-200 dark:border-purple-800 p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                    <span className="text-sm font-semibold text-purple-900 dark:text-purple-100">
                      AI Lead Score
                    </span>
                  </div>
                  <div
                    className={`text-2xl font-bold ${
                      lead.aiScore >= 80
                        ? 'text-red-600 dark:text-red-400'
                        : lead.aiScore >= 50
                          ? 'text-yellow-600 dark:text-yellow-400'
                          : 'text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    {lead.aiScore >= 80 ? '🔥' : lead.aiScore >= 50 ? '🟡' : '❄️'} {lead.aiScore}/100
                  </div>
                </div>
                {lead.aiTags && lead.aiTags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {lead.aiTags.map((tag, idx) => (
                      <Badge
                        key={idx}
                        variant="outline"
                        className="text-xs bg-white dark:bg-gray-900"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* AI Message Suggestions */}
            {lead.aiSuggestions && lead.aiSuggestions.length > 0 && (
              <div className="rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950 p-4">
                <div className="flex items-center gap-2 mb-3">
                  <MessageSquare className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <span className="text-sm font-semibold text-blue-900 dark:text-blue-100">
                    AI-Generated First Messages
                  </span>
                </div>
                <div className="space-y-2">
                  {lead.aiSuggestions.map((suggestion, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-2 p-3 bg-white dark:bg-gray-900 rounded border border-blue-100 dark:border-blue-900"
                    >
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-semibold flex items-center justify-center">
                        {index + 1}
                      </span>
                      <p className="flex-1 text-sm text-gray-700 dark:text-gray-300">
                        {suggestion}
                      </p>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7 flex-shrink-0"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(suggestion)
                            setCopiedSuggestion(`${lead.id}-${index}`)
                            setTimeout(() => setCopiedSuggestion(null), 2000)
                          } catch (err) {
                            console.error('Failed to copy:', err)
                          }
                        }}
                      >
                        {copiedSuggestion === `${lead.id}-${index}` ? (
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
                {lead.phone && (
                  <p className="text-xs text-blue-700 dark:text-blue-300 mt-2">
                    💡 Copy and paste into WhatsApp to send to {lead.phone}
                  </p>
                )}
              </div>
            )}

            {/* Form Answers */}
            {lead.formAnswers && Object.keys(lead.formAnswers).length > 0 && (
              <div className="rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 p-4">
                <span className="text-sm font-semibold text-gray-900 dark:text-white mb-3 block">
                  Form Details
                </span>
                <div className="space-y-2">
                  {Object.entries(lead.formAnswers).map(([key, value]) => (
                    <div key={key} className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400 font-medium">
                        {key.replace(/([A-Z])/g, ' $1').trim()}:
                      </span>
                      <span className="text-gray-900 dark:text-white">
                        {String(value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Response Time */}
            {responseTime && (
              <div className="rounded-lg bg-blue-50 border border-blue-200 p-3">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-900">
                    Response time: {responseTime}
                  </span>
                </div>
              </div>
            )}

            {/* Email Templates */}
            {lead.email && templates.length > 0 && (
              <div className="space-y-2">
                <Label>Send Email</Label>
                <Select
                  value={selectedTemplate}
                  onValueChange={handleTemplateSelect}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select email template" />
                  </SelectTrigger>
                  <SelectContent>
                    {templates.map((template) => (
                      <SelectItem key={template.id} value={template.id}>
                        {template.name}
                        {template.is_default && " (Default)"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Email Form */}
            {showEmailForm && lead.email && (
              <div className="rounded-lg border border-gray-200 p-4 space-y-3">
                <div>
                  <Label>Subject</Label>
                  <Input
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    placeholder="Email subject"
                  />
                </div>
                <div>
                  <Label>Body</Label>
                  <Textarea
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    placeholder="Email body"
                    rows={6}
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={handleSendEmail}
                    disabled={sendingEmail || !emailSubject || !emailBody}
                    size="sm"
                  >
                    {sendingEmail ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Send Email
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setShowEmailForm(false)
                      setEmailSubject("")
                      setEmailBody("")
                      setSelectedTemplate("")
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {/* Notes Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Notes
                </Label>
              </div>

              <div className="space-y-2">
                <Textarea
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Add a note..."
                  rows={3}
                />
                <Button
                  onClick={handleAddNote}
                  disabled={notesLoading || !newNote.trim()}
                  size="sm"
                >
                  {notesLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    "Add Note"
                  )}
                </Button>
              </div>

              <div className="space-y-3 mt-4">
                {notes.map((note) => (
                  <div
                    key={note.id}
                    className="rounded-lg border border-gray-200 p-3 bg-gray-50"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Avatar
                          fallback={
                            note.profiles?.name?.[0] ||
                            note.profiles?.email?.[0] ||
                            "U"
                          }
                          className="h-6 w-6"
                        />
                        <span className="text-sm font-medium">
                          {note.profiles?.name || note.profiles?.email || "Unknown"}
                        </span>
                      </div>
                      <span className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(note.created_at), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">
                      {note.note}
                    </p>
                  </div>
                ))}

                {notes.length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">
                    No notes yet. Add one above.
                  </p>
                )}
              </div>
            </div>

            {/* Activity Timeline */}
            <div className="space-y-3">
              <Label className="text-base font-semibold flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Activity Timeline
              </Label>

              <div className="space-y-2">
                {activities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-3 text-sm border-l-2 border-gray-200 pl-3 py-2"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium">
                          {activity.profiles?.name ||
                            activity.profiles?.email ||
                            "System"}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatDistanceToNow(new Date(activity.created_at), {
                            addSuffix: true,
                          })}
                        </span>
                      </div>
                      <p className="text-gray-700">{activity.description}</p>
                    </div>
                  </div>
                ))}

                {activities.length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">
                    No activity yet.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </DialogContent>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the lead
              "{lead?.name}" and all associated notes and activities.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
            >
              {deleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  )
}

