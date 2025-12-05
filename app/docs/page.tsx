import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50 px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-12">
        {/* Header */}
        <header className="space-y-4 text-center">
          <Badge className="mb-2 border-indigo-200 bg-indigo-50 text-indigo-700">
            Product guide
          </Badge>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            How LeadFlow works
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-slate-600">
            This page explains what LeadFlow does, how your data flows through the
            system, and what you need to do to get value from day one.
          </p>
        </header>

        {/* High-level overview */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-2xl text-slate-900">
              What LeadFlow does for you
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-slate-700">
            <p>
              LeadFlow automatically captures leads from your website and
              integrations, routes them to the right salesperson, and keeps
              everyone on your team in sync via a shared kanban board and instant
              notifications.
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <span className="font-semibold">Capture</span> – Leads come in
                from your forms, landing pages, or other tools.
              </li>
              <li>
                <span className="font-semibold">Route</span> – Each new lead is
                assigned to the right person in your team.
              </li>
              <li>
                <span className="font-semibold">Notify</span> – Salespeople get
                notified instantly (e.g. WhatsApp / email) so they can respond
                fast.
              </li>
              <li>
                <span className="font-semibold">Track</span> – You manage all
                leads from a simple, visual kanban board.
              </li>
            </ul>
          </CardContent>
        </Card>

        {/* Getting started steps */}
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-slate-900">
            What you need to do as a new user
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle className="text-lg">1. Create your account</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-slate-700">
                <p>
                  Go to the signup page and create your LeadFlow workspace. This
                  is where all your leads, teammates, and settings live.
                </p>
                <Button size="sm" variant="outline" asChild>
                  <a href="/signup">Create your workspace</a>
                </Button>
              </CardContent>
            </Card>

            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle className="text-lg">2. Invite your sales team</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-slate-700">
                <p>
                  From the dashboard, add your salespeople so you can assign leads
                  to the right person. Each teammate will get their own view of
                  leads assigned to them.
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle className="text-lg">
                  3. Connect your lead sources
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-slate-700">
                <p>
                  Set up how leads enter LeadFlow. This usually means:
                </p>
                <ul className="list-disc space-y-1 pl-5">
                  <li>Connecting your website forms or landing pages</li>
                  <li>Configuring webhooks from ad platforms or other tools</li>
                </ul>
                <p className="text-xs text-slate-500">
                  Your workspace&apos;s API &amp; webhook details are available
                  in the dashboard integrations/settings pages.
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle className="text-lg">
                  4. Define your routing rules
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-slate-700">
                <p>
                  Decide how leads are distributed: round-robin, territory-based,
                  or specific rules (e.g. &quot;all enterprise leads go to Jane&quot;).
                </p>
                <p>
                  Once rules are set, new leads are automatically assigned — no
                  manual spreadsheets or handoff messages.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* How the product behaves */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">
            What actually happens when a new lead comes in
          </h2>
          <Card className="border-slate-200">
            <CardContent className="space-y-4 pt-6 text-sm text-slate-700">
              <ol className="list-decimal space-y-2 pl-5">
                <li>
                  A form submission, webhook, or API call sends lead data to your
                  LeadFlow workspace.
                </li>
                <li>
                  LeadFlow validates the payload and creates a new lead record
                  with contact info, source, and any custom fields.
                </li>
                <li>
                  Your routing rules decide which salesperson (or team) should own
                  the lead.
                </li>
                <li>
                  The assigned salesperson is notified (e.g. via WhatsApp/email),
                  and the lead appears in the &quot;New&quot; column of your
                  kanban board in the dashboard.
                </li>
                <li>
                  As the team works the lead, they drag it across columns (e.g.
                  Contacted → Qualified → Won/Lost) so everyone can see the
                  current status at a glance.
                </li>
              </ol>
              <p>
                This flow repeats automatically for every new lead — once you set
                it up, there is nothing to babysit or run manually.
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Roles & access */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">
            Who uses what in LeadFlow
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle className="text-lg">Workspace owner / admin</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <ul className="list-disc space-y-1 pl-5">
                  <li>Creates the workspace and manages billing</li>
                  <li>Configures integrations, routing rules, and webhook/API use</li>
                  <li>Invites and manages salespeople</li>
                  <li>Monitors pipeline performance in the dashboard</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle className="text-lg">Salespeople</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <ul className="list-disc space-y-1 pl-5">
                  <li>Receive instant notifications for new leads</li>
                  <li>Work leads from their personal queue on the kanban board</li>
                  <li>Update lead stages and notes as they progress</li>
                  <li>Ensure no lead is missed or left unattended</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* FAQ / expectations */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">
            FAQs and what to expect
          </h2>
          <Card className="border-slate-200">
            <CardContent className="space-y-4 pt-6 text-sm text-slate-700">
              <div>
                <p className="font-semibold">
                  Do I need a developer to set this up?
                </p>
                <p>
                  For most teams, no. Basic setup (account, team, simple forms)
                  can be done without code. If you&apos;re integrating complex
                  systems or custom CRMs, a developer may help with webhooks/API.
                </p>
              </div>
              <div>
                <p className="font-semibold">
                  What happens if a notification fails?
                </p>
                <p>
                  Leads are always stored safely in your LeadFlow dashboard. Even
                  if a WhatsApp or email notification is delayed, you can still
                  see and work every lead from the kanban board.
                </p>
              </div>
              <div>
                <p className="font-semibold">Can I test without real customers?</p>
                <p>
                  Yes. You can create test leads from your own forms or via the
                  API/webhook using sample data, then verify that routing and
                  notifications behave as expected before going live.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Final CTA */}
        <section className="mt-4 text-center">
          <p className="mb-4 text-sm text-slate-600">
            When you&apos;re ready, start your trial and connect your first lead
            source. You can always come back to this page if you need a refresher.
          </p>
          <Button size="lg" className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white" asChild>
            <a href="/signup">Start your 14-day free trial</a>
          </Button>
        </section>
      </div>
    </div>
  );
}


