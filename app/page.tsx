import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { ArrowRight, CheckCircle, Zap, Users, BarChart3, Bell, Globe, Link, Mail, Sparkles, TrendingUp, Clock, Shield, Star, Lock, Award, MessageSquare, Rocket, Target, Timer } from "lucide-react"

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* Navigation - Neo-Brutalist */}
      <nav className="border-b-4 border-black bg-yellow-400 sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 sm:h-20 items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex h-8 w-8 sm:h-12 sm:w-12 items-center justify-center bg-black border-2 sm:border-4 border-black">
                <Zap className="h-4 w-4 sm:h-7 sm:w-7 text-yellow-400" />
              </div>
              <span className="text-lg sm:text-2xl font-black text-black tracking-tight">LEADFLOW</span>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <Button variant="ghost" className="hidden md:inline-flex text-sm text-black hover:bg-black hover:text-yellow-400 font-bold border-2 border-black rounded-none" asChild>
                <a href="#features">Features</a>
              </Button>
              <Button variant="ghost" className="hidden md:inline-flex text-sm text-black hover:bg-black hover:text-yellow-400 font-bold border-2 border-black rounded-none" asChild>
                <a href="#pricing">Pricing</a>
              </Button>
              <Button variant="outline" className="text-xs sm:text-sm border-2 sm:border-4 border-black bg-white text-black hover:bg-black hover:text-yellow-400 font-bold rounded-none shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] sm:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] px-2 sm:px-4" asChild>
                <a href="/login">Sign in</a>
              </Button>
              <Button className="hidden sm:inline-flex text-xs sm:text-sm bg-black text-yellow-400 hover:bg-yellow-400 hover:text-black border-2 sm:border-4 border-black font-black rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 px-2 sm:px-4" asChild>
                <a href="/signup">GET STARTED</a>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section - Neo-Brutalist */}
      <section className="relative px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24 bg-white">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-16 items-center">
            {/* Left Column */}
            <div className="flex flex-col gap-6 sm:gap-8">
              <div className="flex flex-col gap-4 sm:gap-6">
                <Badge className="w-fit border-2 sm:border-4 border-black bg-pink-400 text-black hover:bg-pink-500 font-black rounded-none shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] sm:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2">
                  ⚡ INSTANT LEAD ROUTING
                </Badge>
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-black leading-tight">
                  NEVER MISS A{" "}
                  <span className="bg-yellow-400 border-2 sm:border-4 border-black px-2 sm:px-4 inline-block mt-1">
                    LEAD
                  </span>{" "}
                  AGAIN
                </h1>
                <p className="text-base sm:text-lg md:text-xl text-black leading-relaxed font-bold">
                  Auto-route website leads to salespeople instantly. AI-powered scoring, smart routing, and personalized message suggestions. 
                  Beautiful kanban board. WhatsApp + Email notifications.{" "}
                  <span className="bg-purple-400 border-2 border-black px-1.5 sm:px-2 inline-block ml-1 sm:ml-2 text-sm sm:text-base">AI-POWERED</span>
                </p>
                
                {/* Key benefits - Neo-Brutalist */}
                <div className="flex flex-col gap-3 sm:gap-4 pt-2 sm:pt-4">
                  <div className="flex items-center gap-3 sm:gap-4 border-2 sm:border-4 border-black bg-blue-400 p-3 sm:p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                    <div className="flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center bg-black border-2 border-black shrink-0">
                      <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-blue-400" />
                    </div>
                    <span className="text-black font-black text-sm sm:text-base md:text-lg">SET UP IN UNDER 5 MINUTES</span>
                  </div>
                  <div className="flex items-center gap-3 sm:gap-4 border-2 sm:border-4 border-black bg-purple-400 p-3 sm:p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                    <div className="flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center bg-black border-2 border-black shrink-0">
                      <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-purple-400" />
                    </div>
                    <span className="text-black font-black text-sm sm:text-base md:text-lg">NO CREDIT CARD REQUIRED</span>
                  </div>
                  <div className="flex items-center gap-3 sm:gap-4 border-2 sm:border-4 border-black bg-green-400 p-3 sm:p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                    <div className="flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center bg-black border-2 border-black shrink-0">
                      <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-400" />
                    </div>
                    <span className="text-black font-black text-sm sm:text-base md:text-lg">14-DAY FREE TRIAL</span>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col gap-3 sm:gap-4 sm:flex-row">
                <Button size="lg" className="text-sm sm:text-base md:text-lg bg-black text-yellow-400 hover:bg-yellow-400 hover:text-black border-2 sm:border-4 border-black font-black rounded-none shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-all hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1" asChild>
                  <a href="/signup">
                  START FREE TRIAL
                  <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6" />
                  </a>
                </Button>
                <Button size="lg" variant="outline" className="text-sm sm:text-base md:text-lg border-2 sm:border-4 border-black bg-white text-black hover:bg-black hover:text-yellow-400 font-bold rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]" asChild>
                  <a href="/dashboard">
                  <Bell className="mr-2 h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6" />
                  VIEW DEMO
                  </a>
                </Button>
              </div>

              {/* Trust Indicators */}
              <div className="flex flex-col gap-4 sm:gap-6 pt-4 sm:pt-6 border-2 sm:border-4 border-black bg-white p-4 sm:p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="flex -space-x-2 sm:-space-x-3">
                    <Avatar fallback="JD" className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 border-2 sm:border-4 border-black bg-yellow-400 text-black font-black text-xs sm:text-sm" />
                    <Avatar fallback="SM" className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 border-2 sm:border-4 border-black bg-pink-400 text-black font-black text-xs sm:text-sm" />
                    <Avatar fallback="AK" className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 border-2 sm:border-4 border-black bg-blue-400 text-black font-black text-xs sm:text-sm" />
                    <Avatar fallback="MR" className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 border-2 sm:border-4 border-black bg-green-400 text-black font-black text-xs sm:text-sm" />
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-0.5 sm:gap-1">
                      <Star className="h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 text-yellow-400 fill-yellow-400" />
                      <Star className="h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 text-yellow-400 fill-yellow-400" />
                      <Star className="h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 text-yellow-400 fill-yellow-400" />
                      <Star className="h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 text-yellow-400 fill-yellow-400" />
                      <Star className="h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 text-yellow-400 fill-yellow-400" />
                    </div>
                    <p className="text-xs sm:text-sm md:text-base text-black font-black">
                      <span className="bg-yellow-400 border-2 border-black px-1.5 sm:px-2 text-xs sm:text-sm">500+</span> teams growing faster
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3 sm:gap-4 pt-3 sm:pt-4 border-t-2 sm:border-t-4 border-black">
                  <div className="border-2 sm:border-4 border-black bg-white p-2 sm:p-3 text-center">
                    <p className="text-xl sm:text-2xl md:text-3xl font-black text-black">99.9%</p>
                    <p className="text-xs text-black font-bold">UPTIME</p>
                  </div>
                  <div className="border-2 sm:border-4 border-black bg-white p-2 sm:p-3 text-center">
                    <p className="text-xl sm:text-2xl md:text-3xl font-black text-black">&lt;2min</p>
                    <p className="text-xs text-black font-bold">RESPONSE TIME</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Dashboard Preview - Neo-Brutalist */}
            <div className="relative lg:pl-8 mt-8 lg:mt-0">
              <Card className="relative border-2 sm:border-4 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] sm:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
                <CardHeader className="border-b-2 sm:border-b-4 border-black bg-yellow-400 p-3 sm:p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <CardTitle className="text-base sm:text-lg md:text-xl lg:text-2xl text-black font-black">TODAY'S LEADS</CardTitle>
                      <div className="flex h-3 w-3 sm:h-4 sm:w-4 bg-green-400 border-2 border-black"></div>
                    </div>
                    <Badge className="bg-black text-yellow-400 border-2 border-black font-black rounded-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] sm:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] text-xs px-2 py-0.5">
                      <Zap className="mr-1 h-3 w-3 sm:h-4 sm:w-4" />
                      LIVE
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-3 sm:p-4 md:p-6 bg-white">
                  <div className="flex flex-col gap-3 sm:gap-4">
                    {/* Lead Card 1 - AI Scored Hot Lead */}
                    <div className="flex items-start gap-2 sm:gap-3 md:gap-4 border-2 sm:border-4 border-black bg-pink-400 p-3 sm:p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                      <Avatar fallback="JD" className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 border-2 sm:border-4 border-black bg-black text-pink-400 font-black text-xs sm:text-sm shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-black text-black text-sm sm:text-base md:text-lg truncate">JOHN DOE</p>
                            <p className="text-xs sm:text-sm text-black font-bold truncate">john@example.com</p>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <Badge className="shrink-0 bg-black text-yellow-400 border-2 border-black font-black rounded-none text-xs px-1.5 py-0.5">NEW</Badge>
                            <Badge className="shrink-0 bg-red-500 text-white border-2 border-black font-black rounded-none text-[10px] px-1 py-0.5">🔥 92/100</Badge>
                          </div>
                        </div>
                        <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-black font-bold">
                          Interested in Enterprise plan
                        </p>
                        <div className="mt-2 sm:mt-3 flex gap-1.5 sm:gap-2 flex-wrap">
                          <Badge className="text-xs border-2 border-black bg-green-400 text-black font-bold rounded-none px-1.5 py-0.5">NOTIFIED</Badge>
                          <Badge className="text-xs border-2 border-black bg-purple-400 text-black font-bold rounded-none px-1.5 py-0.5">AI HOT</Badge>
                          <Badge className="text-xs border-2 border-black bg-blue-400 text-black font-bold rounded-none px-1.5 py-0.5">2M AGO</Badge>
                        </div>
                      </div>
                    </div>

                    {/* Lead Card 2 */}
                    <div className="flex items-start gap-2 sm:gap-3 md:gap-4 border-2 sm:border-4 border-black bg-blue-400 p-3 sm:p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                      <Avatar fallback="SM" className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 border-2 sm:border-4 border-black bg-black text-blue-400 font-black text-xs sm:text-sm shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-black text-black text-sm sm:text-base md:text-lg truncate">SARAH MILLER</p>
                            <p className="text-xs sm:text-sm text-black font-bold truncate">sarah@company.com</p>
                          </div>
                          <Badge className="shrink-0 bg-black text-purple-400 border-2 border-black font-black rounded-none text-xs px-1.5 py-0.5">FOLLOW UP</Badge>
                        </div>
                        <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-black font-bold">
                          Asked about integrations
                        </p>
                        <div className="mt-2 sm:mt-3 flex gap-1.5 sm:gap-2 flex-wrap">
                          <Badge className="text-xs border-2 border-black bg-purple-400 text-black font-bold rounded-none px-1.5 py-0.5">ASSIGNED</Badge>
                          <Badge className="text-xs border-2 border-black bg-blue-400 text-black font-bold rounded-none px-1.5 py-0.5">15M AGO</Badge>
                        </div>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-3 sm:pt-4 border-t-2 sm:border-t-4 border-black">
                      <div className="text-center p-2 sm:p-3 md:p-4 border-2 sm:border-4 border-black bg-yellow-400">
                        <p className="text-xl sm:text-2xl md:text-3xl font-black text-black">24</p>
                        <p className="text-xs text-black font-bold">TODAY</p>
                      </div>
                      <div className="text-center p-2 sm:p-3 md:p-4 border-2 sm:border-4 border-black bg-green-400">
                        <p className="text-xl sm:text-2xl md:text-3xl font-black text-black">156</p>
                        <p className="text-xs text-black font-bold">WEEK</p>
                      </div>
                      <div className="text-center p-2 sm:p-3 md:p-4 border-2 sm:border-4 border-black bg-pink-400">
                        <p className="text-xl sm:text-2xl md:text-3xl font-black text-black">89%</p>
                        <p className="text-xs text-black font-bold">RESPONSE</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section - Neo-Brutalist */}
      <section className="relative bg-yellow-400 px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20 border-t-2 sm:border-t-4 border-black">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-8 sm:mb-12 md:mb-16">
            <Badge className="mb-3 sm:mb-4 border-2 sm:border-4 border-black bg-pink-400 text-black font-black rounded-none shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] sm:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2">
              ⚡ SIMPLE PROCESS
            </Badge>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-black">
              HOW IT WORKS
            </h2>
            <p className="mt-3 sm:mt-4 text-base sm:text-lg md:text-xl lg:text-2xl text-black max-w-2xl mx-auto font-bold">
              Three simple steps to never miss a lead again
            </p>
          </div>

          <div className="grid gap-6 sm:gap-8 md:grid-cols-3 relative">
            {/* Step 1 */}
            <div className="relative flex flex-col items-center text-center border-2 sm:border-4 border-black bg-white p-4 sm:p-6 md:p-8 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              <div className="mb-4 sm:mb-6 flex h-16 w-16 sm:h-20 sm:w-20 md:h-24 md:w-24 items-center justify-center bg-black border-2 sm:border-4 border-black">
                <Globe className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 text-yellow-400" />
              </div>
              <div className="mb-3 sm:mb-4 flex h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 items-center justify-center bg-pink-400 border-2 sm:border-4 border-black text-black font-black text-xl sm:text-2xl">
                1
              </div>
              <h3 className="mb-3 sm:mb-4 text-xl sm:text-2xl md:text-3xl font-black text-black">CAPTURE</h3>
              <p className="text-black leading-relaxed font-bold text-sm sm:text-base md:text-lg">
                Connect your website forms and landing pages. 
                Every new lead is automatically captured in real-time.
              </p>
              <div className="mt-4 sm:mt-6 flex flex-wrap gap-2 justify-center">
                <Badge className="text-xs border-2 border-black bg-blue-400 text-black font-bold rounded-none px-2 py-0.5">WEBSITE FORMS</Badge>
                <Badge className="text-xs border-2 border-black bg-green-400 text-black font-bold rounded-none px-2 py-0.5">LANDING PAGES</Badge>
              </div>
            </div>

            {/* Step 2 */}
            <div className="relative flex flex-col items-center text-center border-2 sm:border-4 border-black bg-white p-4 sm:p-6 md:p-8 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              <div className="mb-4 sm:mb-6 flex h-16 w-16 sm:h-20 sm:w-20 md:h-24 md:w-24 items-center justify-center bg-black border-2 sm:border-4 border-black">
                <Sparkles className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 text-purple-400" />
              </div>
              <div className="mb-3 sm:mb-4 flex h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 items-center justify-center bg-purple-400 border-2 sm:border-4 border-black text-black font-black text-xl sm:text-2xl">
                2
              </div>
              <h3 className="mb-3 sm:mb-4 text-xl sm:text-2xl md:text-3xl font-black text-black">AI SCORE & ROUTE</h3>
              <p className="text-black leading-relaxed font-bold text-sm sm:text-base md:text-lg">
                AI instantly scores leads (0-100) and routes intelligently. Hot leads go to your best salesperson, 
                warm leads get round-robin, cold leads enter nurture queue.
              </p>
              <div className="mt-4 sm:mt-6 flex flex-wrap gap-2 justify-center">
                <Badge className="text-xs border-2 border-black bg-pink-400 text-black font-bold rounded-none px-2 py-0.5">AI SCORING</Badge>
                <Badge className="text-xs border-2 border-black bg-yellow-400 text-black font-bold rounded-none px-2 py-0.5">SMART ROUTING</Badge>
              </div>
            </div>

            {/* Step 3 */}
            <div className="relative flex flex-col items-center text-center border-2 sm:border-4 border-black bg-white p-4 sm:p-6 md:p-8 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              <div className="mb-4 sm:mb-6 flex h-16 w-16 sm:h-20 sm:w-20 md:h-24 md:w-24 items-center justify-center bg-black border-2 sm:border-4 border-black">
                <Bell className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 text-green-400" />
              </div>
              <div className="mb-3 sm:mb-4 flex h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 items-center justify-center bg-green-400 border-2 sm:border-4 border-black text-black font-black text-xl sm:text-2xl">
                3
              </div>
              <h3 className="mb-3 sm:mb-4 text-xl sm:text-2xl md:text-3xl font-black text-black">ALERT</h3>
              <p className="text-black leading-relaxed font-bold text-sm sm:text-base md:text-lg">
                Instant notifications via WhatsApp and email ensure your team 
                responds within minutes, not hours.
              </p>
              <div className="mt-4 sm:mt-6 flex flex-wrap gap-2 justify-center">
                <Badge className="text-xs border-2 border-black bg-green-400 text-black font-bold rounded-none px-2 py-0.5">WHATSAPP</Badge>
                <Badge className="text-xs border-2 border-black bg-blue-400 text-black font-bold rounded-none px-2 py-0.5">EMAIL</Badge>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid - Neo-Brutalist */}
      <section id="features" className="px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20 bg-white border-t-2 sm:border-t-4 border-black">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-8 sm:mb-12 md:mb-16">
            <Badge className="mb-3 sm:mb-4 border-2 sm:border-4 border-black bg-purple-400 text-black font-black rounded-none shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] sm:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2">
              ⚡ FEATURES
            </Badge>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-black">
              EVERYTHING YOU NEED TO CONVERT
            </h2>
            <p className="mt-3 sm:mt-4 text-base sm:text-lg md:text-xl lg:text-2xl text-black max-w-2xl mx-auto font-bold">
              Powerful features designed to help you capture, route, and close more deals
            </p>
          </div>

          <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {/* Feature 1 - AI Scoring */}
            <Card className="group relative border-2 sm:border-4 border-black bg-purple-400 hover:bg-purple-500 transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1">
              <CardHeader className="p-4 sm:p-6">
                <div className="mb-3 sm:mb-4 flex h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 items-center justify-center bg-black border-2 sm:border-4 border-black">
                  <Sparkles className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-purple-400" />
                </div>
                <CardTitle className="text-xl sm:text-2xl md:text-3xl text-black font-black">AI LEAD SCORING</CardTitle>
                <CardDescription className="text-sm sm:text-base text-black leading-relaxed font-bold">
                  AI instantly scores every lead 0-100 based on budget, timeline, intent, and sentiment. 
                  Hot leads (80+) get priority routing to your best salesperson.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Feature 2 - AI Smart Routing */}
            <Card className="group relative border-2 sm:border-4 border-black bg-pink-400 hover:bg-pink-500 transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1">
              <CardHeader className="p-4 sm:p-6">
                <div className="mb-3 sm:mb-4 flex h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 items-center justify-center bg-black border-2 sm:border-4 border-black">
                  <Target className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-pink-400" />
                </div>
                <CardTitle className="text-xl sm:text-2xl md:text-3xl text-black font-black">SMART ROUTING</CardTitle>
                <CardDescription className="text-sm sm:text-base text-black leading-relaxed font-bold">
                  AI-powered routing: Hot leads → Best salesperson, Warm → Round-robin, Cold → Nurture queue. 
                  Never waste a high-value lead again.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Feature 3 - AI Message Suggestions */}
            <Card className="group relative border-2 sm:border-4 border-black bg-blue-400 hover:bg-blue-500 transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1">
              <CardHeader className="p-4 sm:p-6">
                <div className="mb-3 sm:mb-4 flex h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 items-center justify-center bg-black border-2 sm:border-4 border-black">
                  <MessageSquare className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-blue-400" />
                </div>
                <CardTitle className="text-xl sm:text-2xl md:text-3xl text-black font-black">AI REPLY SUGGESTIONS</CardTitle>
                <CardDescription className="text-sm sm:text-base text-black leading-relaxed font-bold">
                  Get 3 AI-generated personalized WhatsApp first messages for every lead. 
                  Copy, paste, send. Close deals faster with perfect opening messages.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Feature 4 - Fast Response */}
            <Card className="group relative border-2 sm:border-4 border-black bg-green-400 hover:bg-green-500 transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1">
              <CardHeader className="p-4 sm:p-6">
                <div className="mb-3 sm:mb-4 flex h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 items-center justify-center bg-black border-2 sm:border-4 border-black">
                  <Timer className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-green-400" />
                </div>
                <CardTitle className="text-xl sm:text-2xl md:text-3xl text-black font-black">INSTANT NOTIFICATIONS</CardTitle>
                <CardDescription className="text-sm sm:text-base text-black leading-relaxed font-bold">
                  Respond to leads within minutes with instant WhatsApp and email alerts. 
                  Speed is the difference between winning and losing.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Feature 5 - Kanban Pipeline */}
            <Card className="group relative border-2 sm:border-4 border-black bg-yellow-400 hover:bg-yellow-500 transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1">
              <CardHeader className="p-4 sm:p-6">
                <div className="mb-3 sm:mb-4 flex h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 items-center justify-center bg-black border-2 sm:border-4 border-black">
                  <BarChart3 className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-yellow-400" />
                </div>
                <CardTitle className="text-xl sm:text-2xl md:text-3xl text-black font-black">KANBAN PIPELINE</CardTitle>
                <CardDescription className="text-sm sm:text-base text-black leading-relaxed font-bold">
                  Beautiful kanban board with AI scores, tags, and insights. Drag and drop leads 
                  through stages. See AI data at a glance.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Feature 6 - Easy Setup */}
            <Card className="group relative border-2 sm:border-4 border-black bg-orange-400 hover:bg-orange-500 transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1">
              <CardHeader className="p-4 sm:p-6">
                <div className="mb-3 sm:mb-4 flex h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 items-center justify-center bg-black border-2 sm:border-4 border-black">
                  <Rocket className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-orange-400" />
                </div>
                <CardTitle className="text-xl sm:text-2xl md:text-3xl text-black font-black">EASY SETUP</CardTitle>
                <CardDescription className="text-sm sm:text-base text-black leading-relaxed font-bold">
                  Connect any form in minutes. Universal script works with all website builders. 
                  AI Smart Forms available. No developer needed.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Trust Section - Neo-Brutalist */}
      <section className="px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20 bg-green-400 border-t-2 sm:border-t-4 border-black">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-8 sm:mb-12 md:mb-16">
            <Badge className="mb-3 sm:mb-4 border-2 sm:border-4 border-black bg-yellow-400 text-black font-black rounded-none shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] sm:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2">
              🛡️ TRUST & SECURITY
            </Badge>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-black">
              BUILT FOR TRUST
            </h2>
          </div>

          <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
            <div className="border-2 sm:border-4 border-black bg-white p-4 sm:p-6 md:p-8 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] text-center">
              <div className="mb-3 sm:mb-4 flex h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 items-center justify-center bg-black border-2 sm:border-4 border-black mx-auto">
                <Lock className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-yellow-400" />
              </div>
              <h3 className="text-lg sm:text-xl md:text-2xl font-black text-black mb-2 sm:mb-3">SECURE</h3>
              <p className="text-sm sm:text-base text-black font-bold">Bank-level encryption. Your data is safe with us.</p>
            </div>
            <div className="border-2 sm:border-4 border-black bg-white p-4 sm:p-6 md:p-8 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] text-center">
              <div className="mb-3 sm:mb-4 flex h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 items-center justify-center bg-black border-2 sm:border-4 border-black mx-auto">
                <Award className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-pink-400" />
              </div>
              <h3 className="text-lg sm:text-xl md:text-2xl font-black text-black mb-2 sm:mb-3">RELIABLE</h3>
              <p className="text-sm sm:text-base text-black font-bold">99.9% uptime guarantee. Never miss a lead.</p>
            </div>
            <div className="border-2 sm:border-4 border-black bg-white p-4 sm:p-6 md:p-8 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] text-center">
              <div className="mb-3 sm:mb-4 flex h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 items-center justify-center bg-black border-2 sm:border-4 border-black mx-auto">
                <Shield className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-blue-400" />
              </div>
              <h3 className="text-lg sm:text-xl md:text-2xl font-black text-black mb-2 sm:mb-3">GUARANTEED</h3>
              <p className="text-sm sm:text-base text-black font-bold">14-day free trial. Cancel anytime. No questions asked.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section - Neo-Brutalist */}
      <section id="pricing" className="relative bg-white px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20 border-t-2 sm:border-t-4 border-black">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-8 sm:mb-12 md:mb-16">
            <Badge className="mb-3 sm:mb-4 border-2 sm:border-4 border-black bg-yellow-400 text-black font-black rounded-none shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] sm:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2">
              💰 PRICING
            </Badge>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-black">
              SIMPLE, TRANSPARENT PRICING
            </h2>
            <p className="mt-3 sm:mt-4 text-base sm:text-lg md:text-xl lg:text-2xl text-black max-w-2xl mx-auto font-bold">
              Start free, upgrade as you grow. No hidden fees.
            </p>
          </div>

          <div className="grid gap-6 sm:gap-8 lg:grid-cols-2 max-w-5xl mx-auto">
            {/* Starter Plan */}
            <Card className="relative border-2 sm:border-4 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] sm:shadow-[10px_10px_0px_0px_rgba(0,0,0,1)]">
              <CardHeader className="pb-4 sm:pb-6 md:pb-8 border-b-2 sm:border-b-4 border-black bg-blue-400 p-4 sm:p-6">
                <CardTitle className="text-2xl sm:text-3xl md:text-4xl text-black font-black">STARTER</CardTitle>
                <CardDescription className="text-sm sm:text-base text-black font-bold">Perfect for small teams</CardDescription>
                <div className="mt-4 sm:mt-6">
                  <span className="text-4xl sm:text-5xl md:text-6xl font-black text-black">$29</span>
                  <span className="text-black text-base sm:text-lg md:text-xl font-bold">/month</span>
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 bg-white">
                <ul className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
                  <li className="flex items-start gap-2 sm:gap-3">
                    <div className="flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center bg-black border-2 border-black mt-0.5 shrink-0">
                      <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 text-green-400 shrink-0" />
                    </div>
                    <span className="text-black font-bold text-sm sm:text-base md:text-lg">Up to 100 leads/month</span>
                  </li>
                  <li className="flex items-start gap-2 sm:gap-3">
                    <div className="flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center bg-black border-2 border-black mt-0.5 shrink-0">
                      <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 text-green-400 shrink-0" />
                    </div>
                    <span className="text-black font-bold text-sm sm:text-base md:text-lg">WhatsApp + Email notifications</span>
                  </li>
                  <li className="flex items-start gap-2 sm:gap-3">
                    <div className="flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center bg-black border-2 border-black mt-0.5 shrink-0">
                      <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 text-green-400 shrink-0" />
                    </div>
                    <span className="text-black font-bold text-sm sm:text-base md:text-lg">Kanban board</span>
                  </li>
                  <li className="flex items-start gap-2 sm:gap-3">
                    <div className="flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center bg-black border-2 border-black mt-0.5 shrink-0">
                      <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 text-green-400 shrink-0" />
                    </div>
                    <span className="text-black font-bold text-sm sm:text-base md:text-lg">AI Scoring + Smart Routing</span>
                  </li>
                  <li className="flex items-start gap-2 sm:gap-3">
                    <div className="flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center bg-black border-2 border-black mt-0.5 shrink-0">
                      <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 text-green-400 shrink-0" />
                    </div>
                    <span className="text-black font-bold text-sm sm:text-base md:text-lg">2 team members</span>
                  </li>
                </ul>
                <Button className="w-full text-sm sm:text-base border-2 sm:border-4 border-black bg-white text-black hover:bg-black hover:text-yellow-400 font-black rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]" size="lg">
                  START FREE TRIAL
                </Button>
              </CardContent>
            </Card>

            {/* Pro Plan */}
            <Card className="relative border-2 sm:border-4 border-black bg-yellow-400 shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] sm:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
              <div className="absolute -top-4 sm:-top-6 left-1/2 -translate-x-1/2">
                <Badge className="bg-black text-yellow-400 border-2 sm:border-4 border-black font-black rounded-none shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] sm:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] px-3 sm:px-6 py-1 sm:py-2 text-xs sm:text-sm">
                  ⭐ MOST POPULAR
                </Badge>
              </div>
              <CardHeader className="pb-4 sm:pb-6 md:pb-8 border-b-2 sm:border-b-4 border-black bg-black p-4 sm:p-6">
                <CardTitle className="text-2xl sm:text-3xl md:text-4xl text-yellow-400 font-black">PRO</CardTitle>
                <CardDescription className="text-sm sm:text-base text-yellow-400 font-bold">For growing teams</CardDescription>
                <div className="mt-4 sm:mt-6">
                  <span className="text-4xl sm:text-5xl md:text-6xl font-black text-yellow-400">$99</span>
                  <span className="text-yellow-400 text-base sm:text-lg md:text-xl font-bold">/month</span>
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 bg-yellow-400">
                <ul className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
                  <li className="flex items-start gap-2 sm:gap-3">
                    <div className="flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center bg-black border-2 border-black mt-0.5 shrink-0">
                      <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 text-green-400 shrink-0" />
                    </div>
                    <span className="text-black font-bold text-sm sm:text-base md:text-lg">Unlimited leads</span>
                  </li>
                  <li className="flex items-start gap-2 sm:gap-3">
                    <div className="flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center bg-black border-2 border-black mt-0.5 shrink-0">
                      <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 text-green-400 shrink-0" />
                    </div>
                    <span className="text-black font-bold text-sm sm:text-base md:text-lg">WhatsApp + Email + SMS</span>
                  </li>
                  <li className="flex items-start gap-2 sm:gap-3">
                    <div className="flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center bg-black border-2 border-black mt-0.5 shrink-0">
                      <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 text-green-400 shrink-0" />
                    </div>
                    <span className="text-black font-bold text-sm sm:text-base md:text-lg">Full AI Suite: Scoring + Routing + Replies</span>
                  </li>
                  <li className="flex items-start gap-2 sm:gap-3">
                    <div className="flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center bg-black border-2 border-black mt-0.5 shrink-0">
                      <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 text-green-400 shrink-0" />
                    </div>
                    <span className="text-black font-bold text-sm sm:text-base md:text-lg">AI Smart Forms + Unlimited forms</span>
                  </li>
                  <li className="flex items-start gap-2 sm:gap-3">
                    <div className="flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center bg-black border-2 border-black mt-0.5 shrink-0">
                      <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 text-green-400 shrink-0" />
                    </div>
                    <span className="text-black font-bold text-sm sm:text-base md:text-lg">Advanced kanban + analytics</span>
                  </li>
                  <li className="flex items-start gap-2 sm:gap-3">
                    <div className="flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center bg-black border-2 border-black mt-0.5 shrink-0">
                      <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 text-green-400 shrink-0" />
                    </div>
                    <span className="text-black font-bold text-sm sm:text-base md:text-lg">Unlimited team members</span>
                  </li>
                  <li className="flex items-start gap-2 sm:gap-3">
                    <div className="flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center bg-black border-2 border-black mt-0.5 shrink-0">
                      <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 text-green-400 shrink-0" />
                    </div>
                    <span className="text-black font-bold text-sm sm:text-base md:text-lg">All integrations + API</span>
                  </li>
                </ul>
                <Button className="w-full text-sm sm:text-base bg-black text-yellow-400 hover:bg-yellow-400 hover:text-black border-2 sm:border-4 border-black font-black rounded-none shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-all hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1" size="lg">
                  START FREE TRIAL
                  <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section - Neo-Brutalist */}
      <section className="px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20 bg-black border-t-2 sm:border-t-4 border-black">
        <div className="mx-auto max-w-7xl">
          <Card className="relative overflow-hidden border-2 sm:border-4 border-yellow-400 bg-black text-yellow-400 shadow-[8px_8px_0px_0px_rgba(255,235,59,1)] sm:shadow-[12px_12px_0px_0px_rgba(255,235,59,1)]">
            <CardContent className="relative p-6 sm:p-8 md:p-12 lg:p-16 text-center">
              <Badge className="mb-4 sm:mb-6 border-2 sm:border-4 border-yellow-400 bg-yellow-400 text-black font-black rounded-none shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] sm:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2">
                ⚡ START TODAY
              </Badge>
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-black mb-4 sm:mb-6 text-yellow-400">
                READY TO NEVER MISS A LEAD AGAIN?
              </h2>
              <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-yellow-400 mb-6 sm:mb-8 md:mb-10 max-w-2xl mx-auto leading-relaxed font-bold">
                Join hundreds of teams already closing more deals with LeadFlow. 
                Start your 14-day free trial today.
              </p>
              <div className="flex flex-col gap-3 sm:gap-4 sm:flex-row justify-center">
                <Button size="lg" className="text-sm sm:text-base md:text-lg bg-yellow-400 text-black hover:bg-black hover:text-yellow-400 border-2 sm:border-4 border-yellow-400 font-black rounded-none shadow-[6px_6px_0px_0px_rgba(255,235,59,1)] sm:shadow-[8px_8px_0px_0px_rgba(255,235,59,1)] transition-all hover:shadow-[3px_3px_0px_0px_rgba(255,235,59,1)] hover:translate-x-1 hover:translate-y-1">
                  START FREE TRIAL
                  <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6" />
                </Button>
                <Button size="lg" variant="outline" className="text-sm sm:text-base md:text-lg border-2 sm:border-4 border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-black font-bold rounded-none shadow-[4px_4px_0px_0px_rgba(255,235,59,1)] sm:shadow-[6px_6px_0px_0px_rgba(255,235,59,1)]">
                  SCHEDULE A DEMO
                </Button>
              </div>
              <p className="mt-6 sm:mt-8 text-xs sm:text-sm md:text-base text-yellow-400 font-bold">
                NO CREDIT CARD REQUIRED • CANCEL ANYTIME • 14-DAY FREE TRIAL
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer - Neo-Brutalist */}
      <footer className="border-t-2 sm:border-t-4 border-black bg-yellow-400 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-4">
            <div className="md:col-span-1 lg:col-span-1">
              <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
                <div className="flex h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 items-center justify-center bg-black border-2 sm:border-4 border-black">
                  <Zap className="h-4 w-4 sm:h-5 sm:w-5 md:h-7 md:w-7 text-yellow-400" />
                </div>
                <span className="text-lg sm:text-xl md:text-2xl font-black text-black tracking-tight">LEADFLOW</span>
              </div>
              <p className="text-xs sm:text-sm text-black leading-relaxed font-bold">
                Never miss a lead with instant routing and notifications.
              </p>
            </div>

            <div>
              <h3 className="font-black text-black mb-3 sm:mb-4 text-sm sm:text-base md:text-lg">PRODUCT</h3>
              <ul className="space-y-2 sm:space-y-3 text-xs sm:text-sm text-black font-bold">
                <li><a href="/#features" className="hover:underline">Features</a></li>
                <li><a href="/#pricing" className="hover:underline">Pricing</a></li>
                <li><a href="/dashboard/integrations" className="hover:underline">Integrations</a></li>
                <li><a href="/docs" className="hover:underline">Docs</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-black text-black mb-3 sm:mb-4 text-sm sm:text-base md:text-lg">COMPANY</h3>
              <ul className="space-y-2 sm:space-y-3 text-xs sm:text-sm text-black font-bold">
                <li><a href="#" className="hover:underline">About</a></li>
                <li><a href="#" className="hover:underline">Blog</a></li>
                <li><a href="#" className="hover:underline">Careers</a></li>
                <li><a href="#" className="hover:underline">Contact</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-black text-black mb-3 sm:mb-4 text-sm sm:text-base md:text-lg">LEGAL</h3>
              <ul className="space-y-2 sm:space-y-3 text-xs sm:text-sm text-black font-bold">
                <li><a href="#" className="hover:underline">Privacy</a></li>
                <li><a href="#" className="hover:underline">Terms</a></li>
                <li><a href="#" className="hover:underline">Security</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-8 sm:mt-12 border-t-2 sm:border-t-4 border-black pt-6 sm:pt-8">
            <p className="text-center text-xs sm:text-sm text-black font-bold">
              © 2025 LEADFLOW. ALL RIGHTS RESERVED.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
