import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, CheckCircle2, Compass, Layers, ShieldCheck, Sparkles, Users } from 'lucide-react'
import { api } from '../lib/api'
import type { PageResponse, ProjectCard } from '../types/api'
import { ProjectCardItem } from '../components/ProjectCardItem'
import { useAuth } from '../context/AuthContext'

export function LandingPage() {
  const { isAuthenticated } = useAuth()
  const { data: featured } = useQuery({
    queryKey: ['landing-projects'],
    queryFn: () => api.get<PageResponse<ProjectCard>>('/projects?size=3&sort=newest'),
  })

  return (
    <div className="min-h-screen bg-white text-navy-900">
      {/* Header */}
      <header className="border-b border-slate-200/80 bg-white/95 backdrop-blur sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 font-bold text-lg text-navy-900">
            <div className="h-8 w-8 rounded-lg bg-navy-900 text-white flex items-center justify-center">
              <Layers className="h-4 w-4" />
            </div>
            ProjectBridge
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <Link to="/explore" className="hover:text-navy-900">Explore Projects</Link>
            <a href="#how-it-works" className="hover:text-navy-900">How Matching Works</a>
            <a href="#featured" className="hover:text-navy-900">Featured Ideas</a>
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link to="/dashboard" className="pb-btn-primary">
                Go to Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="pb-btn-secondary">Sign In</Link>
                <Link to="/register" className="pb-btn-primary">Get Started</Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-brand-50 border border-brand-200 px-3.5 py-1 text-xs font-semibold text-brand-700">
              <Sparkles className="h-3.5 w-3.5" />
              Purpose-Built for Student Builders, Designers & Researchers
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-navy-950 leading-[1.12]">
              Turn ambitious project ideas into balanced, committed teams.
            </h1>
            <p className="text-lg text-slate-600 max-w-2xl leading-relaxed">
              ProjectBridge connects creators who have concrete project ideas with contributors who have the exact skills,
              availability, and domain interest to build together—complete with transparent matching and dedicated team workspaces.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link to="/register" className="pb-btn-accent px-6 py-3 text-base">
                Create Your Profile <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/explore" className="pb-btn-secondary px-6 py-3 text-base">
                <Compass className="h-4 w-4" /> Explore Open Projects
              </Link>
            </div>
            <div className="pt-4 flex flex-wrap gap-6 text-sm text-slate-600">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Explainable weighted matching</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Structured collaboration requests</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Private team workspaces</span>
            </div>
          </div>

          {/* Example Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-navy-950 text-white p-6 shadow-xl border border-navy-800 space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-brand-300">Example Project Match</span>
                <span className="rounded-full bg-brand-600 px-3 py-1 text-xs font-bold">88.5 / 100 Match</span>
              </div>
              <div>
                <h3 className="text-lg font-bold">AI-Powered Personal Finance Application</h3>
                <p className="text-sm text-navy-200 mt-1">
                  Intelligent cash-flow & expense categorizer built by students for early-career builders.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {['Java', 'React', 'UI/UX', 'Machine Learning'].map((skill) => (
                  <span key={skill} className="rounded-md bg-navy-800 border border-navy-700 px-2.5 py-1 text-xs font-medium text-navy-100">
                    {skill}
                  </span>
                ))}
              </div>
              <div className="rounded-xl bg-navy-900/90 border border-navy-800 p-4 space-y-2 text-xs">
                <div className="flex justify-between text-navy-200">
                  <span>Skill Compatibility (50%)</span>
                  <span className="font-semibold text-white">92 / 100</span>
                </div>
                <div className="flex justify-between text-navy-200">
                  <span>Interest Alignment (20%)</span>
                  <span className="font-semibold text-white">85 / 100</span>
                </div>
                <div className="flex justify-between text-navy-200">
                  <span>Experience & Availability (30%)</span>
                  <span className="font-semibold text-white">85 / 100</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-navy-950">Focused on execution, not social noise</h2>
          <p className="mt-2 text-slate-600">Every feature is engineered to move teams from initial idea to tracked milestones.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="pb-card p-6 space-y-3">
            <div className="h-10 w-10 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-navy-900">1. Transparent Team Matching</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              See exactly why a project matches you across skills (50%), interests (20%), experience (20%), and weekly availability (10%). Adjust weights anytime.
            </p>
          </div>
          <div className="pb-card p-6 space-y-3">
            <div className="h-10 w-10 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-navy-900">2. Purposeful Applications</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Applicants share relevant skills and proposed contributions. Owners review compatibility breakdowns before accepting members within team-size limits.
            </p>
          </div>
          <div className="pb-card p-6 space-y-3">
            <div className="h-10 w-10 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-navy-900">3. Private Team Workspaces</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Accepted collaborators unlock project milestones, task boards, progress analytics, and persistent team discussion threads.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Open Projects */}
      <section id="featured" className="bg-slate-50 border-t border-slate-200/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-navy-950">Active Projects Seeking Collaborators</h2>
              <p className="text-sm text-slate-600 mt-1">Browse real projects published on ProjectBridge</p>
            </div>
            <Link to="/explore" className="text-sm font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1">
              View all projects <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {(featured?.content ?? []).map((project) => (
              <ProjectCardItem key={project.id} project={project} showMatchBadge={false} />
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-navy-950 text-navy-300 py-8 text-center text-xs">
        <p>ProjectBridge — Intelligent Team Matching & Project Collaboration Platform</p>
      </footer>
    </div>
  )
}
