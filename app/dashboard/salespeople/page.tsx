'use client'

import { useState, useEffect } from 'react'
import { Sidebar } from '@/components/dashboard/Sidebar'
import { Topbar } from '@/components/dashboard/Topbar'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { createClient } from '@/lib/supabase-client'
import { salespersonSchema, type SalespersonInput } from '@/lib/schemas'
import {
  Users,
  Plus,
  Edit,
  Trash2,
  Mail,
  Phone,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from 'lucide-react'

type Salesperson = {
  id: string
  name: string
  email: string | null
  whatsapp: string | null
  workspace_id: string
}

export default function SalespeoplePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [salespeople, setSalespeople] = useState<Salesperson[]>([])
  const [loading, setLoading] = useState(true)
  const [workspaceId, setWorkspaceId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  
  // Dialog states
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [editingSalesperson, setEditingSalesperson] = useState<Salesperson | null>(null)
  const [deletingSalesperson, setDeletingSalesperson] = useState<Salesperson | null>(null)
  const [submitting, setSubmitting] = useState(false)
  
  // Form state
  const [formData, setFormData] = useState<SalespersonInput>({
    name: '',
    email: '',
    whatsapp: '',
  })
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  useEffect(() => {
    loadSalespeople()
  }, [])

  const loadSalespeople = async () => {
    try {
      setLoading(true)
      setError(null)
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setError('Not authenticated')
        setLoading(false)
        return
      }

      // Get user's workspace
      const { data: workspace, error: workspaceError } = await supabase
        .from('workspaces')
        .select('id')
        .eq('owner', user.id)
        .maybeSingle()

      if (workspaceError || !workspace) {
        setError('Workspace not found. Please create a workspace first.')
        setLoading(false)
        return
      }

      setWorkspaceId(workspace.id)

      // Load salespeople for this workspace
      const { data: salespeopleData, error: salespeopleError } = await supabase
        .from('salespeople')
        .select('*')
        .eq('workspace_id', workspace.id)
        .order('name', { ascending: true })

      if (salespeopleError) {
        setError('Failed to load salespeople: ' + salespeopleError.message)
        setLoading(false)
        return
      }

      setSalespeople(salespeopleData || [])
    } catch (err) {
      setError('An unexpected error occurred')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenAddDialog = () => {
    setEditingSalesperson(null)
    setFormData({
      name: '',
      email: '',
      whatsapp: '',
    })
    setPassword('')
    setConfirmPassword('')
    setIsDialogOpen(true)
  }

  const handleOpenEditDialog = (salesperson: Salesperson) => {
    setEditingSalesperson(salesperson)
    setFormData({
      name: salesperson.name,
      email: salesperson.email || '',
      whatsapp: salesperson.whatsapp || '',
    })
    setPassword('')
    setConfirmPassword('')
    setIsDialogOpen(true)
  }

  const handleOpenDeleteDialog = (salesperson: Salesperson) => {
    setDeletingSalesperson(salesperson)
    setIsDeleteDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setSuccess(null)

    try {
      // Validate form data
      const validationResult = salespersonSchema.safeParse(formData)
      if (!validationResult.success) {
        setError(validationResult.error.issues[0]?.message || 'Validation failed')
        setSubmitting(false)
        return
      }

      if (!workspaceId) {
        setError('Workspace not found')
        setSubmitting(false)
        return
      }

      const supabase = createClient()
      const validatedData = validationResult.data

      if (editingSalesperson) {
        // Update existing salesperson
        const { error: updateError } = await supabase
          .from('salespeople')
          .update({
            name: validatedData.name,
            email: validatedData.email || null,
            whatsapp: validatedData.whatsapp || null,
          })
          .eq('id', editingSalesperson.id)

        if (updateError) {
          setError('Failed to update salesperson: ' + updateError.message)
          setSubmitting(false)
          return
        }

        setSuccess('Salesperson updated successfully')
      } else {
        // Create new salesperson user (auth + membership + salesperson record)
        if (!validatedData.email) {
          setError('Email is required to create a salesperson login')
          setSubmitting(false)
          return
        }

        if (!password || password.length < 6) {
          setError('Password must be at least 6 characters')
          setSubmitting(false)
          return
        }

        if (password !== confirmPassword) {
          setError('Passwords do not match')
          setSubmitting(false)
          return
        }

        const res = await fetch('/api/salespeople', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: validatedData.name,
            email: validatedData.email,
            whatsapp: validatedData.whatsapp,
            password,
          }),
          })

        if (!res.ok) {
          const data = await res.json().catch(() => ({}))
          setError(data.error || 'Failed to create salesperson')
          setSubmitting(false)
          return
        }

        setSuccess('Salesperson user created successfully')
      }

      setIsDialogOpen(false)
      await loadSalespeople()
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError('An unexpected error occurred')
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deletingSalesperson) return

    setSubmitting(true)
    setError(null)

    try {
      const supabase = createClient()
      const { error: deleteError } = await supabase
        .from('salespeople')
        .delete()
        .eq('id', deletingSalesperson.id)

      if (deleteError) {
        setError('Failed to delete salesperson: ' + deleteError.message)
        setSubmitting(false)
        return
      }

      setSuccess('Salesperson deleted successfully')
      setIsDeleteDialogOpen(false)
      setDeletingSalesperson(null)
      await loadSalespeople()
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError('An unexpected error occurred')
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
        <aside className="hidden lg:block w-64 shrink-0 shadow-sm">
          <Sidebar />
        </aside>
        <div className="flex flex-col flex-1 overflow-hidden">
          <Topbar onMenuClick={() => {}} />
          <main className="flex-1 overflow-y-auto p-6 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-600 dark:text-indigo-400" />
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 shadow-sm">
        <Sidebar />
      </aside>

      {/* Mobile Sidebar */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="p-0 w-64">
          <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
          <Sidebar />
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
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Salespeople</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Manage your sales team and their contact information
                </p>
              </div>
              <Button onClick={handleOpenAddDialog} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Salesperson
              </Button>
            </div>

            {/* Success/Error Messages */}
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

            {/* Salespeople List */}
            {salespeople.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Users className="h-12 w-12 text-gray-400 dark:text-gray-500 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    No salespeople yet
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-center mb-4">
                    Add your first salesperson to start routing leads
                  </p>
                  <Button onClick={handleOpenAddDialog} className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add Salesperson
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {salespeople.map((salesperson) => (
                  <Card key={salesperson.id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg">{salesperson.name}</CardTitle>
                          <CardDescription className="mt-1">
                            Salesperson
                          </CardDescription>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleOpenEditDialog(salesperson)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950"
                            onClick={() => handleOpenDeleteDialog(salesperson)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {salesperson.email && (
                        <div className="flex items-center gap-2 text-sm">
                          <Mail className="h-4 w-4 text-gray-400" />
                          <a
                            href={`mailto:${salesperson.email}`}
                            className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:underline"
                          >
                            {salesperson.email}
                          </a>
                        </div>
                      )}
                      {salesperson.whatsapp && (
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                          <a
                            href={`tel:${salesperson.whatsapp}`}
                            className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:underline"
                          >
                            {salesperson.whatsapp}
                          </a>
                        </div>
                      )}
                      {!salesperson.email && !salesperson.whatsapp && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 italic">
                          No contact information
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Add/Edit Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingSalesperson ? 'Edit Salesperson' : 'Add Salesperson'}
                  </DialogTitle>
                  <DialogDescription>
                    {editingSalesperson
                      ? 'Update the salesperson information below.'
                      : 'Add a new salesperson to your team. They will receive lead notifications via email and WhatsApp.'}
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">
                        Name <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        placeholder="John Doe"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        placeholder="john@example.com"
                      />
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Email address for lead notifications
                      </p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="whatsapp">WhatsApp Number</Label>
                      <Input
                        id="whatsapp"
                        type="tel"
                        value={formData.whatsapp}
                        onChange={(e) =>
                          setFormData({ ...formData, whatsapp: e.target.value })
                        }
                        placeholder="+1234567890"
                      />
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        WhatsApp number for lead notifications
                      </p>
                    </div>
                    {!editingSalesperson && (
                      <>
                        <div className="space-y-2">
                          <Label htmlFor="password">
                            Password <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                          />
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            This will be the password they use to sign in. You can share it with them securely.
                          </p>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="confirmPassword">
                            Confirm Password <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id="confirmPassword"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                          />
                        </div>
                      </>
                    )}
                  </div>
                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsDialogOpen(false)}
                      disabled={submitting}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={submitting}>
                      {submitting ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          {editingSalesperson ? 'Updating...' : 'Creating...'}
                        </>
                      ) : editingSalesperson ? (
                        'Update'
                      ) : (
                        'Create'
                      )}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete{' '}
                    <strong>{deletingSalesperson?.name}</strong> from your sales team.
                    This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel disabled={submitting}>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDelete}
                    disabled={submitting}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Deleting...
                      </>
                    ) : (
                      'Delete'
                    )}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </main>
      </div>
    </div>
  )
}

