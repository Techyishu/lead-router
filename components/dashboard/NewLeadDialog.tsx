"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

interface NewLeadDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAddLead: (lead: {
    name: string
    phone: string
    email: string
    source: string
    notes: string
  }) => void | Promise<void>
}

export const NewLeadDialog = ({
  open,
  onOpenChange,
  onAddLead,
}: NewLeadDialogProps) => {
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [source, setSource] = useState("")
  const [notes, setNotes] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!name || !email || !source) {
      return
    }

    await onAddLead({
      name,
      phone,
      email,
      source,
      notes,
    })

    // Reset form
    setName("")
    setPhone("")
    setEmail("")
    setSource("")
    setNotes("")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] shadow-xl">
        <DialogHeader className="space-y-2">
          <DialogTitle className="text-xl font-bold text-gray-900">Add New Lead</DialogTitle>
          <DialogDescription className="text-gray-600">
            Enter the lead details below. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit}>
          <div className="grid gap-5 py-4">
            {/* Name */}
            <div className="grid gap-2">
              <Label htmlFor="name" className="text-sm font-medium text-gray-900">
                Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="h-10 border-gray-200 focus:border-indigo-300 focus:ring-indigo-200"
                required
              />
            </div>

            {/* Phone */}
            <div className="grid gap-2">
              <Label htmlFor="phone" className="text-sm font-medium text-gray-900">Phone</Label>
              <Input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="h-10 border-gray-200 focus:border-indigo-300 focus:ring-indigo-200"
              />
            </div>

            {/* Email */}
            <div className="grid gap-2">
              <Label htmlFor="email" className="text-sm font-medium text-gray-900">
                Email <span className="text-red-500">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john@example.com"
                className="h-10 border-gray-200 focus:border-indigo-300 focus:ring-indigo-200"
                required
              />
            </div>

            {/* Source */}
            <div className="grid gap-2">
              <Label htmlFor="source" className="text-sm font-medium text-gray-900">
                Source <span className="text-red-500">*</span>
              </Label>
              <Select value={source} onValueChange={setSource}>
                <SelectTrigger id="source" className="h-10 border-gray-200 focus:border-indigo-300 focus:ring-indigo-200">
                  <SelectValue placeholder="Select a source" />
                </SelectTrigger>
                <SelectContent className="shadow-lg">
                  <SelectItem value="Website">Website</SelectItem>
                  <SelectItem value="Facebook Ads">Facebook Ads</SelectItem>
                  <SelectItem value="Instagram">Instagram</SelectItem>
                  <SelectItem value="Google Ads">Google Ads</SelectItem>
                  <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                  <SelectItem value="Referral">Referral</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Notes */}
            <div className="grid gap-2">
              <Label htmlFor="notes" className="text-sm font-medium text-gray-900">Notes</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add any additional notes..."
                rows={4}
                className="resize-none border-gray-200 focus:border-indigo-300 focus:ring-indigo-200"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-gray-300 hover:bg-gray-50"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm hover:shadow-md transition-all duration-200"
            >
              Save Lead
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

