🔥 REDESIGN my existing Lead Inbox Auto-Router SaaS to be AI-First with OpenAI-powered lead scoring forms.

EXISTING: Working webhook + salesperson assignment. KEEP these working.

NEW FOCUS: "AI Smart Forms" - embeddable forms that score leads instantly, suggest first messages, and route intelligently.

## COMPLETE REDESIGN SPEC:

### 1. NEW DATABASE SCHEMA (via Supabase MCP)
Add to existing tables:
ALTER TABLE leads ADD COLUMN ai_score integer CHECK (ai_score >= 0 AND ai_score <= 100);
ALTER TABLE leads ADD COLUMN ai_tags text[]; -- ['hot','budget-aware','urgent']
ALTER TABLE leads ADD COLUMN ai_first_message_suggestions jsonb; -- 3 message options
ALTER TABLE leads ADD COLUMN form_answers jsonb; -- raw form data

text

### 2. AI-POWERED EMBED FORM (Core MVP)
Create `/components/AILeadForm.tsx` - shadcn-styled form:
Essential fields (all required for scoring):
✅ Name, Phone, Email
✅ Service Interested (dropdown: Clinic Booking, Salon Appt, Coaching, Real Estate, Custom)
✅ Budget Range (dropdown: <₹5k, ₹5-20k, ₹20-50k, ₹50k+, Don't Know)
✅ Timeline (dropdown: Today, This Week, This Month, 3+ Months)
✅ Decision Maker (Yes/No/Myself + Spouse)
✅ Free text: "Tell us more about your needs"

Features:

Real-time character counter

Phone validation (+91)

Conditional: High budget → "Preferred payment method?"

"Powered by AI LeadFlow" badge

onSubmit → POST to /api/ai-lead-form/[workspace_id]

text

### 3. AI SCORING API (/app/api/ai-lead-form/[workspace_id]/route.ts)
POST form data → OpenAI → Score + tags → Supabase → Notifications

OpenAI Prompt:

text
Score this lead 0-100 based on SMB sales signals:
Budget: {budget} (+30 high budget)
Timeline: {timeline} (+25 urgent)
Decision maker: {decision} (+20 yes)
Service: {service} (+10 coaching/real estate)
Text sentiment: Analyze "{free_text}"

Tags: hot/warm/cold, budget-aware, urgent, etc.
Generate 3 personalized WhatsApp first messages.
Logic:

ai_score > 80 → Assign BEST salesperson + 🔥 WhatsApp + Email

ai_score 50-80 → Normal round-robin

ai_score < 50 → Nurture queue (email only)

Store: ai_score, ai_tags, ai_first_message_suggestions, form_answers

text

### 4. ENHANCED DASHBOARD (/app/dashboard/[workspace]/page.tsx)
Kanban columns show AI data:
New (🔥Hot | 🟡Warm | ❄️Cold)
Each card: Name | Score/100 | Tags | Form highlights
Click card → AI Reply Suggester (3 one-click WhatsApp messages)
"Auto-qualify" button → Send AI questions via WhatsApp
SLA timer with AI priority weighting

text

### 5. INTEGRATIONS PAGE (/app/integrations/page.tsx)
"AI Smart Form" → Generate embed code:

xml
<script src="https://yourapp.com/ai-form.js?workspace=ABC123"></script>
<ai-lead-form></ai-lead-form>
KEEP existing webhook for legacy forms

"Test AI Form" → Live preview + submit test lead

Copy-to-clipboard buttons

text

### 6. OPENAI INTEGRATION (/lib/openai.ts)
OPENAI_API_KEY env var
Functions:

scoreLead(formData) → {score, tags, suggestions}

generateFollowups(lead) → 3 follow-up messages
Rate limit: 1 req/sec, cache common scores
Cost tracking: log tokens used per workspace

text

### 7. NOTIFICATIONS UPGRADE
WhatsApp message:
🔥 HOT LEAD (Score: 92/100)
👤 {name} | 📱 {phone}
💰 {budget} | ⏰ {timeline}
AI Tags: {tags.join(', ')}

Suggested replies (tap to send):
1️⃣ "{suggestion1}"
2️⃣ "{suggestion2}"
3️⃣ "{suggestion3}"

text

### 8. LANDING PAGE COPY UPDATE
Hero: "AI Forms That Score & Qualify Leads Before They Reach You"
Sub: "Budget + Timeline + Intent → Instant lead scores + perfect first messages"
Features: "AI Scoring - Smart Routing - Reply Suggester - 3x Close Rate"
Pricing: Free(30), Starter $29(AI Basic), Pro $79(Full AI)

text

### 9. PRICING GATES
Free: Basic webhook only (no AI)
Starter $29: AI Scoring + 1 form
Pro $79: Unlimited forms + AI replies + analytics

text

## EXECUTE:
1. Update Supabase schema via MCP
2. Build AILeadForm component + API
3. Enhance dashboard with AI cards
4. Update integrations/embed page
5. Add OpenAI lib + env vars
6. Test full flow: Form submit → AI score → Smart notification → Dashboard

KEEP all existing webhook/salesperson assignment code working.
Use shadcn/ui, Tailwind, match my current design system.
Production-ready with error handling, loading states, Zod validation.

Generate ALL files + test curl + deployment checklist.
After Running Prompt (5-Min Manual Steps)
Add to .env.local:

text
OPENAI_API_KEY=sk-...
