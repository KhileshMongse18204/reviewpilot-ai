import React from 'react'
import {
  ArrowRight,
  Bot,
  Code2,
  GitPullRequest,
  Github,
  Layers3,
  ShieldAlert,
  Sparkles,
  Workflow,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { loginWithGithub } from '@/lib/api'

const features = [
  {
    icon: GitPullRequest,
    title: 'Pull Request Reviews',
    text: 'Automatically reviews new and updated GitHub pull requests.',
  },
  {
    icon: Bot,
    title: 'LLM Code Analysis',
    text: 'Uses AI to detect bugs, risky logic, poor validation, and weak patterns.',
  },
  {
    icon: ShieldAlert,
    title: 'Security Suggestions',
    text: 'Highlights unsafe inputs, exposed secrets, auth issues, and risky code paths.',
  },
  {
    icon: Workflow,
    title: 'Workflow Automation',
    text: 'Posts review summaries and comments directly inside GitHub.',
  },
]

const steps = [
  'Connect your GitHub account',
  'Install ReviewPilot AI on selected repositories',
  'Open or update a pull request',
  'Get AI review comments directly on GitHub',
]

function LandingPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.24),transparent_32%),radial-gradient(circle_at_80%_20%,rgba(16,185,129,0.16),transparent_28%),linear-gradient(180deg,#020617_0%,#0f172a_55%,#020617_100%)]" />
        <div className="absolute inset-0 opacity-[0.12] bg-[linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[size:72px_72px]" />

        <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-28">
          <div className="flex flex-col justify-center">
            <Badge className="w-fit border-cyan-300/30 bg-cyan-300/10 text-cyan-200">
              <Sparkles size={13} className="mr-2" />
              AI-powered GitHub code review
            </Badge>

            <h1 className="mt-7 max-w-4xl text-5xl font-black tracking-tight text-white md:text-6xl lg:text-7xl">
              Review pull requests faster with{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-emerald-300 bg-clip-text text-transparent">
                AI code intelligence.
              </span>
            </h1>

            <p className="mt-7 max-w-2xl text-lg leading-9 text-slate-300">
              ReviewPilot AI connects with GitHub pull requests, analyzes changed
              files, detects bugs and security risks, then posts useful review
              comments directly on the PR.
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <Button onClick={loginWithGithub} size="lg" className="rounded-full">
                <Github size={20} />
                Sign in with GitHub
                <ArrowRight size={18} />
              </Button>

              <a href="#features">
                <Button variant="secondary" size="lg" className="rounded-full">
                  Explore Features
                </Button>
              </a>
            </div>

            <div className="mt-9 grid max-w-xl grid-cols-3 gap-4">
              <div>
                <div className="text-2xl font-black text-white">PR</div>
                <div className="mt-1 text-sm text-slate-400">Webhook based</div>
              </div>
              <div>
                <div className="text-2xl font-black text-white">AI</div>
                <div className="mt-1 text-sm text-slate-400">Review engine</div>
              </div>
              <div>
                <div className="text-2xl font-black text-white">GitHub</div>
                <div className="mt-1 text-sm text-slate-400">Native comments</div>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-[2rem] bg-cyan-400/20 blur-3xl" />

            <Card className="relative overflow-hidden border-white/10 bg-white/10 text-white">
              <CardHeader>
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400 text-slate-950">
                      <Code2 size={22} />
                    </div>
                    <div>
                      <CardTitle className="text-white">AI Review Preview</CardTitle>
                      <CardDescription className="text-slate-300">
                        Pull request #42
                      </CardDescription>
                    </div>
                  </div>

                  <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-bold text-emerald-200">
                    Medium Risk
                  </span>
                </div>
              </CardHeader>

              <CardContent>
                <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-5 font-mono text-sm">
                  <div className="text-slate-500">src/controllers/auth.js</div>
                  <div className="mt-4 space-y-2">
                    <div className="text-emerald-300">+ const user = await User.findOne(&#123; email &#125;)</div>
                    <div className="text-red-300">- if (password === user.password)</div>
                    <div className="text-emerald-300">+ const valid = await bcrypt.compare(password, user.password)</div>
                  </div>
                </div>

                <div className="mt-5 rounded-2xl border border-cyan-300/20 bg-cyan-300/10 p-5">
                  <div className="text-sm font-bold text-cyan-200">
                    ReviewPilot AI Comment
                  </div>
                  <p className="mt-2 text-sm leading-7 text-slate-200">
                    Good improvement. Make sure the login flow also handles the case
                    where the user is not found before calling bcrypt.compare().
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section id="features" className="relative bg-white py-20 text-slate-950">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="max-w-3xl">
            <Badge>Features</Badge>
            <h2 className="mt-5 text-4xl font-black tracking-tight md:text-5xl">
              Built like a real developer tool.
            </h2>
            <p className="mt-5 text-lg leading-8 text-slate-600">
              This is not a simple clone project. It shows GitHub integration,
              AI workflow automation, backend architecture, and production-style
              developer experience.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon

              return (
                <Card key={feature.title} className="border-slate-200">
                  <CardHeader>
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
                      <Icon size={24} />
                    </div>
                    <CardTitle>{feature.title}</CardTitle>
                    <CardDescription>{feature.text}</CardDescription>
                  </CardHeader>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      <section className="bg-slate-50 py-20 text-slate-950">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <div>
            <Badge>Workflow</Badge>
            <h2 className="mt-5 text-4xl font-black tracking-tight md:text-5xl">
              How ReviewPilot AI works
            </h2>
            <p className="mt-5 text-lg leading-8 text-slate-600">
              The flow is simple for users, but powerful in the backend. GitHub
              events trigger the review engine automatically.
            </p>
          </div>

          <div className="grid gap-4">
            {steps.map((step, index) => (
              <div
                key={step}
                className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-950 text-sm font-black text-white">
                  {index + 1}
                </div>
                <div className="text-base font-semibold text-slate-800">
                  {step}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-slate-950 px-5 py-20 text-center text-white">
        <div className="mx-auto max-w-3xl">
          <Layers3 className="mx-auto text-cyan-300" size={42} />
          <h2 className="mt-5 text-4xl font-black tracking-tight">
            Start building your AI reviewer.
          </h2>
          <p className="mt-5 text-lg leading-8 text-slate-300">
            Connect GitHub, install the app, and let ReviewPilot AI review your
            next pull request.
          </p>

          <div className="mt-8">
            <Button onClick={loginWithGithub} size="lg" className="rounded-full">
              <Github size={20} />
              Sign in with GitHub
            </Button>
          </div>
        </div>
      </section>
    </main>
  )
}

export default LandingPage
