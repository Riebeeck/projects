import { useState, useEffect } from 'react'
import {
  Truck, Package, MapPin, Clock, Star, Shield, CreditCard, Phone,
  ChevronRight, Search, Bell, X, Check, AlertTriangle, Info,
  Home, Calendar, User, Settings, Plus, ArrowRight, Eye,
  Sun, Moon, Camera, Upload, Trash2, Edit3, Copy, ExternalLink,
} from 'lucide-react'

/* ──────────────────────────────────────────────────────────────
   Section wrapper
   ────────────────────────────────────────────────────────────── */
function Section({ id, title, description, children }: {
  id: string
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-navy mb-2">{title}</h2>
        <p className="text-gray-500 text-lg">{description}</p>
      </div>
      {children}
    </section>
  )
}

function Swatch({ name, bg, textColor = 'text-gray-700', hex }: {
  name: string
  bg: string
  textColor?: string
  hex: string
}) {
  return (
    <div className="flex flex-col">
      <div className={`${bg} h-16 rounded-lg shadow-sm border border-gray-200`} />
      <span className={`text-xs font-semibold mt-2 ${textColor}`}>{name}</span>
      <span className="text-xs text-gray-400 font-mono">{hex}</span>
    </div>
  )
}

/* ──────────────────────────────────────────────────────────────
   NAV SIDEBAR
   ────────────────────────────────────────────────────────────── */
const SECTIONS = [
  { id: 'brand', label: 'Brand Identity' },
  { id: 'colors', label: 'Color Palette' },
  { id: 'typography', label: 'Typography' },
  { id: 'spacing', label: 'Spacing & Layout' },
  { id: 'buttons', label: 'Buttons' },
  { id: 'forms', label: 'Form Elements' },
  { id: 'cards', label: 'Cards' },
  { id: 'badges', label: 'Status Badges' },
  { id: 'icons', label: 'Icons' },
  { id: 'shadows', label: 'Elevation & Shadows' },
  { id: 'radius', label: 'Border Radius' },
  { id: 'motion', label: 'Motion & Animation' },
  { id: 'navigation', label: 'Navigation Patterns' },
]

/* ══════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ══════════════════════════════════════════════════════════════ */
export default function DesignSystem() {
  const [dark, setDark] = useState(false)
  const [activeSection, setActiveSection] = useState('brand')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    return () => { document.documentElement.classList.remove('dark') }
  }, [dark])

  // Intersection observer to highlight active nav item
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        }
      },
      { rootMargin: '-20% 0px -60% 0px' }
    )
    for (const s of SECTIONS) {
      const el = document.getElementById(s.id)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 transition-colors duration-300">
      {/* ─── Top bar ─── */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl font-bold text-primary tracking-tight">trash</span>
            <span className="text-2xl font-bold text-navy tracking-tight">dash</span>
            <span className="text-xs font-medium text-gray-400 border border-gray-200 rounded-full px-2 py-0.5 ml-2">
              Design System v1.0
            </span>
          </div>
          <button
            onClick={() => setDark(!dark)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
          >
            {dark ? <Sun size={16} /> : <Moon size={16} />}
            {dark ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto flex">
        {/* ─── Sidebar nav ─── */}
        <nav className="hidden lg:block w-56 shrink-0 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto py-8 pr-6">
          <ul className="space-y-1">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className={`block text-sm py-1.5 px-3 rounded-md transition-colors ${
                    activeSection === s.id
                      ? 'text-primary font-semibold bg-primary-light'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* ─── Main content ─── */}
        <main className="flex-1 min-w-0 px-6 py-12 space-y-24">

          {/* ═══════════════════════════════════════════
             1. BRAND IDENTITY
             ═══════════════════════════════════════════ */}
          <Section id="brand" title="Brand Identity" description="The trashdash visual identity — wordmark, voice, and brand principles.">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-10">
              {/* Wordmark */}
              <div className="mb-10">
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-6xl font-bold text-primary tracking-tight">trash</span>
                  <span className="text-6xl font-bold text-navy tracking-tight">dash</span>
                </div>
                <p className="text-lg text-gray-500 max-w-xl">
                  Your junk, handled. Book trusted haulers in minutes.
                </p>
              </div>

              {/* Brand principles */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                  { icon: <Shield size={24} />, title: 'Trustworthy', desc: 'Vetted providers, transparent pricing, insured loads' },
                  { icon: <Clock size={24} />, title: 'Efficient', desc: 'Book in under 60 seconds, real-time tracking' },
                  { icon: <Star size={24} />, title: 'Professional', desc: 'Clean design, clear communication, reliable service' },
                  { icon: <Truck size={24} />, title: 'Approachable', desc: 'Warm tone, simple flows, no jargon' },
                ].map((p) => (
                  <div key={p.title} className="flex flex-col items-start gap-3 p-4 rounded-lg bg-gray-50 border border-gray-200">
                    <div className="text-primary">{p.icon}</div>
                    <h3 className="font-semibold text-gray-800">{p.title}</h3>
                    <p className="text-sm text-gray-500">{p.desc}</p>
                  </div>
                ))}
              </div>

              {/* Voice guidelines */}
              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-5 rounded-lg border border-green-200 bg-green-50">
                  <h4 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
                    <Check size={16} /> Do
                  </h4>
                  <ul className="space-y-2 text-sm text-green-700">
                    <li>"Your pickup is confirmed for tomorrow at 2 PM"</li>
                    <li>"3 items · Estimated $85"</li>
                    <li>"Mike is 5 minutes away"</li>
                  </ul>
                </div>
                <div className="p-5 rounded-lg border border-red-200 bg-red-50">
                  <h4 className="font-semibold text-red-800 mb-3 flex items-center gap-2">
                    <X size={16} /> Don't
                  </h4>
                  <ul className="space-y-2 text-sm text-red-700">
                    <li>"Your service request has been submitted for processing"</li>
                    <li>"Please review our comprehensive pricing matrix"</li>
                    <li>"Your assigned service provider is en route to the pickup location"</li>
                  </ul>
                </div>
              </div>
            </div>
          </Section>

          {/* ═══════════════════════════════════════════
             2. COLOR PALETTE
             ═══════════════════════════════════════════ */}
          <Section id="colors" title="Color Palette" description="Design tokens for every surface, text, and interactive element.">
            {/* Primary */}
            <div className="mb-10">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Primary / Brand</h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <div className="h-24 rounded-xl bg-primary shadow-sm" />
                  <p className="text-sm font-semibold text-gray-700 mt-2">Primary</p>
                  <p className="text-xs text-gray-400 font-mono">#E8672A</p>
                  <p className="text-xs text-gray-400">CTAs, brand accent, links</p>
                </div>
                <div>
                  <div className="h-24 rounded-xl bg-primary-dark shadow-sm" />
                  <p className="text-sm font-semibold text-gray-700 mt-2">Primary Dark</p>
                  <p className="text-xs text-gray-400 font-mono">#C4541D</p>
                  <p className="text-xs text-gray-400">Hover states</p>
                </div>
                <div>
                  <div className="h-24 rounded-xl bg-primary-light shadow-sm border border-gray-200" />
                  <p className="text-sm font-semibold text-gray-700 mt-2">Primary Light</p>
                  <p className="text-xs text-gray-400 font-mono">#FEF3EE</p>
                  <p className="text-xs text-gray-400">Backgrounds, badges</p>
                </div>
              </div>
            </div>

            {/* Navy */}
            <div className="mb-10">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Navy</h3>
              <div className="max-w-xs">
                <div className="h-24 rounded-xl bg-navy shadow-sm" />
                <p className="text-sm font-semibold text-gray-700 mt-2">Navy</p>
                <p className="text-xs text-gray-400 font-mono">#0C1B2A</p>
                <p className="text-xs text-gray-400">Headings, deep backgrounds</p>
              </div>
            </div>

            {/* Gray scale */}
            <div className="mb-10">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Gray Scale (Slate)</h3>
              <div className="grid grid-cols-5 md:grid-cols-10 gap-3">
                {[
                  { name: '50', hex: '#F8FAFC' },
                  { name: '100', hex: '#F1F5F9' },
                  { name: '200', hex: '#E2E8F0' },
                  { name: '300', hex: '#CBD5E1' },
                  { name: '400', hex: '#94A3B8' },
                  { name: '500', hex: '#64748B' },
                  { name: '600', hex: '#475569' },
                  { name: '700', hex: '#334155' },
                  { name: '800', hex: '#1E293B' },
                  { name: '900', hex: '#0F172A' },
                ].map((g) => (
                  <Swatch
                    key={g.name}
                    name={g.name}
                    bg={`bg-gray-${g.name}`}
                    hex={g.hex}
                    textColor={parseInt(g.name) >= 500 ? 'text-gray-600' : 'text-gray-700'}
                  />
                ))}
              </div>
            </div>

            {/* Semantic */}
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Semantic</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { name: 'Success', bg: 'bg-success', hex: '#16A34A', usage: 'Completed, confirmed, payouts' },
                  { name: 'Warning', bg: 'bg-warning', hex: '#D97706', usage: 'Pending actions, alerts' },
                  { name: 'Error', bg: 'bg-error', hex: '#DC2626', usage: 'Destructive, disputes' },
                  { name: 'Info', bg: 'bg-info', hex: '#2563EB', usage: 'Informational states' },
                ].map((c) => (
                  <div key={c.name}>
                    <div className={`${c.bg} h-16 rounded-xl shadow-sm`} />
                    <p className="text-sm font-semibold text-gray-700 mt-2">{c.name}</p>
                    <p className="text-xs text-gray-400 font-mono">{c.hex}</p>
                    <p className="text-xs text-gray-400">{c.usage}</p>
                  </div>
                ))}
              </div>
            </div>
          </Section>

          {/* ═══════════════════════════════════════════
             3. TYPOGRAPHY
             ═══════════════════════════════════════════ */}
          <Section id="typography" title="Typography" description="DM Sans type scale with weight variations. JetBrains Mono for data.">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-8">
              {/* Type scale */}
              <div className="space-y-6">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Type Scale</h3>
                {[
                  { label: '5xl · 48px', cls: 'text-5xl font-bold', text: 'Display heading' },
                  { label: '4xl · 36px', cls: 'text-4xl font-bold', text: 'Page heading' },
                  { label: '3xl · 30px', cls: 'text-3xl font-bold', text: 'Section heading' },
                  { label: '2xl · 24px', cls: 'text-2xl font-semibold', text: 'Card heading' },
                  { label: 'xl · 20px', cls: 'text-xl font-semibold', text: 'Subsection heading' },
                  { label: 'lg · 18px', cls: 'text-lg font-medium', text: 'Lead paragraph text' },
                  { label: 'base · 16px', cls: 'text-base', text: 'Body text — the default size for readable content across the platform.' },
                  { label: 'sm · 14px', cls: 'text-sm', text: 'Secondary text, captions, and helper text for forms.' },
                  { label: 'xs · 12px', cls: 'text-xs', text: 'Fine print, timestamps, badges, and labels.' },
                ].map((t) => (
                  <div key={t.label} className="flex flex-col md:flex-row md:items-baseline gap-2 md:gap-6">
                    <span className="text-xs font-mono text-gray-400 w-32 shrink-0">{t.label}</span>
                    <span className={`${t.cls} text-gray-800`}>{t.text}</span>
                  </div>
                ))}
              </div>

              {/* Weights */}
              <div className="border-t border-gray-200 pt-8 space-y-4">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Weights</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { weight: 'Regular (400)', cls: 'font-normal' },
                    { weight: 'Medium (500)', cls: 'font-medium' },
                    { weight: 'Semibold (600)', cls: 'font-semibold' },
                    { weight: 'Bold (700)', cls: 'font-bold' },
                  ].map((w) => (
                    <div key={w.weight} className="p-4 rounded-lg bg-gray-50 border border-gray-200">
                      <p className={`text-xl text-gray-800 ${w.cls}`}>Aa</p>
                      <p className="text-xs text-gray-400 mt-1">{w.weight}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Monospace */}
              <div className="border-t border-gray-200 pt-8">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Monospace — JetBrains Mono</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-lg bg-gray-50 border border-gray-200">
                    <p className="font-mono text-2xl text-gray-800">$185.00</p>
                    <p className="text-xs text-gray-400 mt-1">Prices</p>
                  </div>
                  <div className="p-4 rounded-lg bg-gray-50 border border-gray-200">
                    <p className="font-mono text-sm text-gray-800">JOB-2024-08A3F</p>
                    <p className="text-xs text-gray-400 mt-1">Reference codes</p>
                  </div>
                  <div className="p-4 rounded-lg bg-gray-50 border border-gray-200">
                    <p className="font-mono text-sm text-gray-800">2:35 PM · Feb 8</p>
                    <p className="text-xs text-gray-400 mt-1">Timestamps</p>
                  </div>
                </div>
              </div>
            </div>
          </Section>

          {/* ═══════════════════════════════════════════
             4. SPACING & LAYOUT
             ═══════════════════════════════════════════ */}
          <Section id="spacing" title="Spacing & Layout" description="4px base grid spacing scale, container widths, and breakpoints.">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-10">
              {/* Spacing scale */}
              <div>
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-6">Spacing Scale (4px base)</h3>
                <div className="space-y-3">
                  {[
                    { token: '1', px: '4px', tw: 'w-1' },
                    { token: '2', px: '8px', tw: 'w-2' },
                    { token: '3', px: '12px', tw: 'w-3' },
                    { token: '4', px: '16px', tw: 'w-4' },
                    { token: '5', px: '20px', tw: 'w-5' },
                    { token: '6', px: '24px', tw: 'w-6' },
                    { token: '8', px: '32px', tw: 'w-8' },
                    { token: '10', px: '40px', tw: 'w-10' },
                    { token: '12', px: '48px', tw: 'w-12' },
                    { token: '16', px: '64px', tw: 'w-16' },
                    { token: '20', px: '80px', tw: 'w-20' },
                    { token: '24', px: '96px', tw: 'w-24' },
                  ].map((s) => (
                    <div key={s.token} className="flex items-center gap-4">
                      <span className="text-xs font-mono text-gray-400 w-8 text-right">{s.token}</span>
                      <div className={`${s.tw} h-4 bg-primary/20 rounded-sm border border-primary/30`} />
                      <span className="text-xs text-gray-500">{s.px}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Breakpoints */}
              <div className="border-t border-gray-200 pt-8">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Breakpoints</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {[
                    { name: 'sm', px: '640px' },
                    { name: 'md', px: '768px' },
                    { name: 'lg', px: '1024px' },
                    { name: 'xl', px: '1280px' },
                    { name: '2xl', px: '1536px' },
                  ].map((bp) => (
                    <div key={bp.name} className="p-3 rounded-lg bg-gray-50 border border-gray-200 text-center">
                      <p className="font-mono text-sm font-medium text-gray-800">{bp.name}</p>
                      <p className="text-xs text-gray-400">{bp.px}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Grid demo */}
              <div className="border-t border-gray-200 pt-8">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Grid Demo (12-column)</h3>
                <div className="grid grid-cols-12 gap-2">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="h-10 bg-primary/10 rounded border border-primary/20 flex items-center justify-center">
                      <span className="text-xs font-mono text-primary/60">{i + 1}</span>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-12 gap-2 mt-2">
                  <div className="col-span-4 h-10 bg-primary/10 rounded border border-primary/20 flex items-center justify-center">
                    <span className="text-xs font-mono text-primary/60">span-4</span>
                  </div>
                  <div className="col-span-8 h-10 bg-primary/10 rounded border border-primary/20 flex items-center justify-center">
                    <span className="text-xs font-mono text-primary/60">span-8</span>
                  </div>
                </div>
                <div className="grid grid-cols-12 gap-2 mt-2">
                  <div className="col-span-3 h-10 bg-primary/10 rounded border border-primary/20 flex items-center justify-center">
                    <span className="text-xs font-mono text-primary/60">span-3</span>
                  </div>
                  <div className="col-span-6 h-10 bg-primary/10 rounded border border-primary/20 flex items-center justify-center">
                    <span className="text-xs font-mono text-primary/60">span-6</span>
                  </div>
                  <div className="col-span-3 h-10 bg-primary/10 rounded border border-primary/20 flex items-center justify-center">
                    <span className="text-xs font-mono text-primary/60">span-3</span>
                  </div>
                </div>
              </div>
            </div>
          </Section>

          {/* ═══════════════════════════════════════════
             5. BUTTONS
             ═══════════════════════════════════════════ */}
          <Section id="buttons" title="Buttons" description="Primary, secondary, outline, ghost, and destructive variants in three sizes.">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-10">
              {/* Variants */}
              <div>
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-6">Variants</h3>
                <div className="flex flex-wrap items-center gap-4">
                  <button className="px-5 py-2.5 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors shadow-sm">
                    Primary
                  </button>
                  <button className="px-5 py-2.5 bg-gray-100 text-gray-700 font-semibold rounded-lg hover:bg-gray-200 transition-colors">
                    Secondary
                  </button>
                  <button className="px-5 py-2.5 border-2 border-primary text-primary font-semibold rounded-lg hover:bg-primary-light transition-colors">
                    Outline
                  </button>
                  <button className="px-5 py-2.5 text-gray-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors">
                    Ghost
                  </button>
                  <button className="px-5 py-2.5 bg-error text-white font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-sm">
                    Destructive
                  </button>
                  <button className="px-5 py-2.5 bg-gray-100 text-gray-400 font-semibold rounded-lg cursor-not-allowed opacity-60" disabled>
                    Disabled
                  </button>
                </div>
              </div>

              {/* Sizes */}
              <div className="border-t border-gray-200 pt-8">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-6">Sizes</h3>
                <div className="flex flex-wrap items-center gap-4">
                  <button className="px-3 py-1.5 text-sm bg-primary text-white font-semibold rounded-md hover:bg-primary-dark transition-colors shadow-sm">
                    Small
                  </button>
                  <button className="px-5 py-2.5 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors shadow-sm">
                    Medium
                  </button>
                  <button className="px-7 py-3.5 text-lg bg-primary text-white font-semibold rounded-xl hover:bg-primary-dark transition-colors shadow-sm">
                    Large
                  </button>
                </div>
              </div>

              {/* With icons */}
              <div className="border-t border-gray-200 pt-8">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-6">With Icons</h3>
                <div className="flex flex-wrap items-center gap-4">
                  <button className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors shadow-sm">
                    <Plus size={18} /> New Job
                  </button>
                  <button className="flex items-center gap-2 px-5 py-2.5 border-2 border-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors">
                    <Upload size={18} /> Upload Photo
                  </button>
                  <button className="flex items-center gap-2 px-5 py-2.5 bg-error text-white font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-sm">
                    <Trash2 size={18} /> Cancel Job
                  </button>
                  <button className="flex items-center gap-2 px-5 py-2.5 text-primary font-semibold rounded-lg hover:bg-primary-light transition-colors">
                    View Details <ArrowRight size={18} />
                  </button>
                </div>
              </div>

              {/* Focus state demo */}
              <div className="border-t border-gray-200 pt-8">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-6">Focus States (Tab to see)</h3>
                <div className="flex flex-wrap items-center gap-4">
                  <button className="px-5 py-2.5 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2">
                    Focus me
                  </button>
                  <button className="px-5 py-2.5 border-2 border-primary text-primary font-semibold rounded-lg hover:bg-primary-light transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2">
                    Focus me
                  </button>
                </div>
              </div>
            </div>
          </Section>

          {/* ═══════════════════════════════════════════
             6. FORM ELEMENTS
             ═══════════════════════════════════════════ */}
          <Section id="forms" title="Form Elements" description="Inputs, selects, textareas, checkboxes, radios, and toggles with all states.">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-10">
              {/* Text inputs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Default Input</label>
                  <input
                    type="text"
                    placeholder="123 Main Street"
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">With Helper Text</label>
                  <input
                    type="text"
                    placeholder="john@example.com"
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow bg-white"
                  />
                  <p className="text-xs text-gray-400 mt-1.5">We'll never share your email.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-error mb-1.5">Error State</label>
                  <input
                    type="text"
                    defaultValue="invalid-email"
                    className="w-full px-4 py-2.5 rounded-lg border-2 border-error text-gray-800 focus:outline-none focus:ring-2 focus:ring-error focus:border-transparent transition-shadow bg-white"
                  />
                  <p className="text-xs text-error mt-1.5">Please enter a valid email address.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1.5">Disabled</label>
                  <input
                    type="text"
                    placeholder="Cannot edit"
                    disabled
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-gray-400 bg-gray-50 cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Select + Textarea */}
              <div className="border-t border-gray-200 pt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Select</label>
                  <select className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow bg-white appearance-none">
                    <option>Furniture</option>
                    <option>Appliances</option>
                    <option>Yard waste</option>
                    <option>Electronics</option>
                    <option>General junk</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Textarea</label>
                  <textarea
                    rows={3}
                    placeholder="Describe your items..."
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow bg-white resize-none"
                  />
                </div>
              </div>

              {/* Checkboxes, Radios, Toggle */}
              <div className="border-t border-gray-200 pt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Checkboxes</h4>
                  <div className="space-y-3">
                    {['Stairs access', 'Heavy items (50+ lbs)', 'Fragile items'].map((label, i) => (
                      <label key={label} className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          defaultChecked={i === 0}
                          className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                        />
                        <span className="text-sm text-gray-700">{label}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Radio Buttons</h4>
                  <div className="space-y-3">
                    {['ASAP', 'Today', 'This week'].map((label, i) => (
                      <label key={label} className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="schedule"
                          defaultChecked={i === 0}
                          className="w-4 h-4 border-gray-300 text-primary focus:ring-primary"
                        />
                        <span className="text-sm text-gray-700">{label}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Toggle Switch</h4>
                  <div className="space-y-4">
                    <ToggleDemo label="Email notifications" defaultOn />
                    <ToggleDemo label="SMS alerts" />
                  </div>
                </div>
              </div>

              {/* Search input */}
              <div className="border-t border-gray-200 pt-8">
                <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Search Input</h4>
                <div className="relative max-w-md">
                  <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search jobs, providers..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow bg-white"
                  />
                </div>
              </div>
            </div>
          </Section>

          {/* ═══════════════════════════════════════════
             7. CARDS
             ═══════════════════════════════════════════ */}
          <Section id="cards" title="Cards" description="Domain-specific card patterns for jobs, providers, and pricing.">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Job Card */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                <div className="bg-primary-light px-5 py-3 flex items-center justify-between">
                  <span className="text-xs font-semibold text-primary bg-white px-2 py-0.5 rounded-full">Booked</span>
                  <span className="text-xs font-mono text-gray-500">JOB-2024-08A3</span>
                </div>
                <div className="p-5 space-y-3">
                  <h3 className="font-semibold text-gray-800">Garage Cleanout</h3>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <MapPin size={14} />
                    <span>123 Oak Street, Austin TX</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Calendar size={14} />
                    <span>Feb 10, 2024 · 2:00 PM</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Package size={14} />
                    <span>~3 cubic yards · 4 items</span>
                  </div>
                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                    <span className="font-mono font-semibold text-lg text-gray-800">$185.00</span>
                    <button className="text-sm font-semibold text-primary hover:text-primary-dark flex items-center gap-1 transition-colors">
                      Details <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Provider Card */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                <div className="p-5 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-navy text-white flex items-center justify-center font-bold text-lg">
                      MR
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">Mike's Removal</h3>
                      <div className="flex items-center gap-1">
                        <Star size={14} className="fill-warning text-warning" />
                        <span className="text-sm font-medium text-gray-700">4.9</span>
                        <span className="text-xs text-gray-400">(127 jobs)</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">Furniture</span>
                    <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">Appliances</span>
                    <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">Yard waste</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 bg-gray-50 rounded-lg">
                      <p className="font-mono text-sm font-semibold text-gray-800">98%</p>
                      <p className="text-xs text-gray-400">Complete</p>
                    </div>
                    <div className="p-2 bg-gray-50 rounded-lg">
                      <p className="font-mono text-sm font-semibold text-gray-800">15m</p>
                      <p className="text-xs text-gray-400">Response</p>
                    </div>
                    <div className="p-2 bg-gray-50 rounded-lg">
                      <p className="font-mono text-sm font-semibold text-gray-800">2.3mi</p>
                      <p className="text-xs text-gray-400">Distance</p>
                    </div>
                  </div>
                  <button className="w-full py-2.5 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors shadow-sm">
                    Select Provider
                  </button>
                </div>
              </div>

              {/* Pricing Card */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                <div className="p-5 space-y-4">
                  <h3 className="font-semibold text-gray-800">Price Breakdown</h3>
                  <div className="space-y-2">
                    {[
                      { label: 'Labor (2 haulers × 1.5 hrs)', amount: '$90.00' },
                      { label: 'Volume (3 cu yd)', amount: '$45.00' },
                      { label: 'Distance (8.2 miles)', amount: '$16.40' },
                      { label: 'Stairs surcharge (2nd floor)', amount: '$15.00' },
                    ].map((line) => (
                      <div key={line.label} className="flex justify-between text-sm">
                        <span className="text-gray-500">{line.label}</span>
                        <span className="font-mono text-gray-700">{line.amount}</span>
                      </div>
                    ))}
                    <div className="border-t border-gray-200 pt-2 flex justify-between text-sm">
                      <span className="text-gray-500">Disposal fee</span>
                      <span className="font-mono text-gray-700">$12.00</span>
                    </div>
                    <div className="border-t border-gray-200 pt-2 flex justify-between text-sm">
                      <span className="text-gray-500">Platform fee (8%)</span>
                      <span className="font-mono text-gray-700">$6.60</span>
                    </div>
                  </div>
                  <div className="border-t-2 border-gray-800 pt-3 flex justify-between">
                    <span className="font-semibold text-gray-800">Total</span>
                    <span className="font-mono font-bold text-xl text-gray-800">$185.00</span>
                  </div>
                  <button className="w-full py-2.5 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors shadow-sm flex items-center justify-center gap-2">
                    <CreditCard size={18} /> Book & Pay
                  </button>
                </div>
              </div>
            </div>
          </Section>

          {/* ═══════════════════════════════════════════
             8. STATUS BADGES
             ═══════════════════════════════════════════ */}
          <Section id="badges" title="Status Badges" description="Color-coded pills for all 12 job states in the lifecycle.">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
              <div className="flex flex-wrap gap-3">
                {[
                  { label: 'Draft', bg: 'bg-gray-100', text: 'text-gray-600' },
                  { label: 'Priced', bg: 'bg-blue-50', text: 'text-info' },
                  { label: 'Booked', bg: 'bg-primary-light', text: 'text-primary' },
                  { label: 'Offered', bg: 'bg-amber-50', text: 'text-warning' },
                  { label: 'Accepted', bg: 'bg-blue-100', text: 'text-blue-700' },
                  { label: 'En Route', bg: 'bg-indigo-50', text: 'text-indigo-600' },
                  { label: 'On Site', bg: 'bg-violet-50', text: 'text-violet-600' },
                  { label: 'Completed', bg: 'bg-emerald-50', text: 'text-success' },
                  { label: 'Confirmed', bg: 'bg-green-100', text: 'text-green-700' },
                  { label: 'Paid Out', bg: 'bg-green-50', text: 'text-green-600' },
                  { label: 'Disputed', bg: 'bg-red-50', text: 'text-error' },
                  { label: 'Cancelled', bg: 'bg-gray-100', text: 'text-gray-500' },
                ].map((badge) => (
                  <span
                    key={badge.label}
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${badge.bg} ${badge.text}`}
                  >
                    {badge.label}
                  </span>
                ))}
              </div>

              {/* State flow diagram */}
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">State Flow</h3>
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  {['Draft', 'Priced', 'Booked', 'Offered', 'Accepted', 'En Route', 'On Site', 'Completed', 'Confirmed', 'Paid Out'].map((state, i) => (
                    <span key={state} className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-gray-50 border border-gray-200 rounded text-xs font-medium text-gray-600">{state}</span>
                      {i < 9 && <ArrowRight size={12} className="text-gray-300" />}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Section>

          {/* ═══════════════════════════════════════════
             9. ICONS
             ═══════════════════════════════════════════ */}
          <Section id="icons" title="Icons" description="Lucide React icons at 16px, 20px, and 24px. Consistent stroke width of 2.">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-8">
              {/* Icon grid */}
              <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
                {[
                  { icon: <Truck />, name: 'Truck' },
                  { icon: <Package />, name: 'Package' },
                  { icon: <MapPin />, name: 'MapPin' },
                  { icon: <Clock />, name: 'Clock' },
                  { icon: <Star />, name: 'Star' },
                  { icon: <Shield />, name: 'Shield' },
                  { icon: <CreditCard />, name: 'CreditCard' },
                  { icon: <Phone />, name: 'Phone' },
                  { icon: <Search />, name: 'Search' },
                  { icon: <Bell />, name: 'Bell' },
                  { icon: <Camera />, name: 'Camera' },
                  { icon: <Upload />, name: 'Upload' },
                  { icon: <Calendar />, name: 'Calendar' },
                  { icon: <User />, name: 'User' },
                  { icon: <Settings />, name: 'Settings' },
                  { icon: <Home />, name: 'Home' },
                  { icon: <Edit3 />, name: 'Edit' },
                  { icon: <Copy />, name: 'Copy' },
                  { icon: <Trash2 />, name: 'Trash' },
                  { icon: <ExternalLink />, name: 'External' },
                  { icon: <Check />, name: 'Check' },
                  { icon: <X />, name: 'X' },
                  { icon: <AlertTriangle />, name: 'Alert' },
                  { icon: <Info />, name: 'Info' },
                ].map((item) => (
                  <div key={item.name} className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="text-gray-600">{item.icon}</div>
                    <span className="text-xs text-gray-400">{item.name}</span>
                  </div>
                ))}
              </div>

              {/* Size comparison */}
              <div className="border-t border-gray-200 pt-8">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Sizes</h3>
                <div className="flex items-end gap-8">
                  <div className="flex flex-col items-center gap-2">
                    <Truck size={16} className="text-gray-600" />
                    <span className="text-xs font-mono text-gray-400">16px</span>
                    <span className="text-xs text-gray-400">Inline</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <Truck size={20} className="text-gray-600" />
                    <span className="text-xs font-mono text-gray-400">20px</span>
                    <span className="text-xs text-gray-400">Default</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <Truck size={24} className="text-gray-600" />
                    <span className="text-xs font-mono text-gray-400">24px</span>
                    <span className="text-xs text-gray-400">Prominent</span>
                  </div>
                </div>
              </div>
            </div>
          </Section>

          {/* ═══════════════════════════════════════════
             10. ELEVATION & SHADOWS
             ═══════════════════════════════════════════ */}
          <Section id="shadows" title="Elevation & Shadows" description="Shadow scale from xs to 2xl for layering depth.">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              {[
                { name: 'xs', cls: 'shadow-xs' },
                { name: 'sm', cls: 'shadow-sm' },
                { name: 'md', cls: 'shadow-md' },
                { name: 'lg', cls: 'shadow-lg' },
                { name: 'xl', cls: 'shadow-xl' },
                { name: '2xl', cls: 'shadow-2xl' },
              ].map((s) => (
                <div key={s.name} className={`bg-white rounded-xl p-6 ${s.cls} border border-gray-100`}>
                  <p className="font-mono text-sm font-medium text-gray-800">{s.name}</p>
                  <p className="text-xs text-gray-400 mt-1">shadow-{s.name}</p>
                </div>
              ))}
            </div>
          </Section>

          {/* ═══════════════════════════════════════════
             11. BORDER RADIUS
             ═══════════════════════════════════════════ */}
          <Section id="radius" title="Border Radius" description="Radius scale from sharp to fully rounded.">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
              <div className="flex flex-wrap items-end gap-6">
                {[
                  { name: 'none', cls: 'rounded-none', val: '0px' },
                  { name: 'sm', cls: 'rounded-sm', val: '4px' },
                  { name: 'md', cls: 'rounded-md', val: '8px' },
                  { name: 'lg', cls: 'rounded-lg', val: '12px' },
                  { name: 'xl', cls: 'rounded-xl', val: '16px' },
                  { name: '2xl', cls: 'rounded-2xl', val: '24px' },
                  { name: 'full', cls: 'rounded-full', val: '9999px' },
                ].map((r) => (
                  <div key={r.name} className="flex flex-col items-center gap-2">
                    <div className={`w-16 h-16 bg-primary ${r.cls}`} />
                    <span className="text-xs font-mono text-gray-600">{r.name}</span>
                    <span className="text-xs text-gray-400">{r.val}</span>
                  </div>
                ))}
              </div>
            </div>
          </Section>

          {/* ═══════════════════════════════════════════
             12. MOTION & ANIMATION
             ═══════════════════════════════════════════ */}
          <Section id="motion" title="Motion & Animation" description="Timing, easing, and interactive animation examples.">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-10">
              {/* Timing reference */}
              <div>
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Duration & Easing</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-lg bg-gray-50 border border-gray-200">
                    <p className="font-mono text-sm text-gray-800">150ms</p>
                    <p className="text-xs text-gray-400 mt-1">Micro — hover, focus, toggle</p>
                  </div>
                  <div className="p-4 rounded-lg bg-gray-50 border border-gray-200">
                    <p className="font-mono text-sm text-gray-800">300ms</p>
                    <p className="text-xs text-gray-400 mt-1">Standard — expand, collapse, modal</p>
                  </div>
                  <div className="p-4 rounded-lg bg-gray-50 border border-gray-200">
                    <p className="font-mono text-sm text-gray-800">500ms</p>
                    <p className="text-xs text-gray-400 mt-1">Emphasis — page transition, skeleton</p>
                  </div>
                </div>
                <p className="text-sm text-gray-500 mt-4">
                  Easing: <code className="font-mono text-xs bg-gray-100 px-1.5 py-0.5 rounded">cubic-bezier(0.4, 0, 0.2, 1)</code> — Tailwind's default <code className="font-mono text-xs bg-gray-100 px-1.5 py-0.5 rounded">ease-in-out</code>
                </p>
              </div>

              {/* Animated examples */}
              <div className="border-t border-gray-200 pt-8">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-6">Interactive Examples</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Hover scale */}
                  <div className="text-center">
                    <div className="inline-block p-6 bg-primary rounded-xl text-white font-semibold cursor-pointer transition-transform duration-150 hover:scale-105 active:scale-95 shadow-sm">
                      Hover & Click Me
                    </div>
                    <p className="text-xs text-gray-400 mt-2">scale 1.05 on hover, 0.95 on press</p>
                  </div>
                  {/* Pulse */}
                  <div className="text-center">
                    <div className="inline-flex items-center gap-2 px-5 py-3 bg-success text-white rounded-lg font-semibold">
                      <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white/75" />
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-white" />
                      </span>
                      Live Tracking
                    </div>
                    <p className="text-xs text-gray-400 mt-2">Ping animation for live states</p>
                  </div>
                  {/* Spin */}
                  <div className="text-center">
                    <div className="inline-flex items-center gap-2 px-5 py-3 bg-gray-100 text-gray-600 rounded-lg font-semibold">
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Loading...
                    </div>
                    <p className="text-xs text-gray-400 mt-2">Spinner for loading states</p>
                  </div>
                </div>
              </div>

              {/* Skeleton loading */}
              <div className="border-t border-gray-200 pt-8">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Skeleton Loading</h3>
                <div className="max-w-sm bg-white border border-gray-200 rounded-xl p-5 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-200 animate-pulse" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
                      <div className="h-3 bg-gray-200 rounded animate-pulse w-1/2" />
                    </div>
                  </div>
                  <div className="h-3 bg-gray-200 rounded animate-pulse" />
                  <div className="h-3 bg-gray-200 rounded animate-pulse w-5/6" />
                  <div className="h-8 bg-gray-200 rounded-lg animate-pulse w-1/3 mt-2" />
                </div>
              </div>
            </div>
          </Section>

          {/* ═══════════════════════════════════════════
             13. NAVIGATION PATTERNS
             ═══════════════════════════════════════════ */}
          <Section id="navigation" title="Navigation Patterns" description="Mobile bottom tabs, admin sidebar, and top navbar mockups.">
            <div className="space-y-8">
              {/* Top Navbar */}
              <div>
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Top Navbar (Desktop)</h3>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-8">
                      <div className="flex items-baseline gap-1">
                        <span className="text-xl font-bold text-primary">trash</span>
                        <span className="text-xl font-bold text-navy">dash</span>
                      </div>
                      <nav className="flex gap-6">
                        <span className="text-sm font-semibold text-primary">Dashboard</span>
                        <span className="text-sm text-gray-500 hover:text-gray-700 cursor-pointer">My Jobs</span>
                        <span className="text-sm text-gray-500 hover:text-gray-700 cursor-pointer">Messages</span>
                        <span className="text-sm text-gray-500 hover:text-gray-700 cursor-pointer">Support</span>
                      </nav>
                    </div>
                    <div className="flex items-center gap-4">
                      <button className="relative p-2 text-gray-400 hover:text-gray-600 transition-colors">
                        <Bell size={20} />
                        <span className="absolute top-1 right-1 w-2 h-2 bg-error rounded-full" />
                      </button>
                      <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm font-semibold">
                        JS
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mobile Bottom Tabs */}
              <div>
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Mobile Bottom Tabs</h3>
                <div className="max-w-sm mx-auto">
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    {/* Mock content */}
                    <div className="h-40 bg-gray-50 flex items-center justify-center">
                      <span className="text-sm text-gray-400">App content area</span>
                    </div>
                    {/* Bottom tabs */}
                    <div className="border-t border-gray-200 flex items-center justify-around py-2 px-4">
                      {[
                        { icon: <Home size={20} />, label: 'Home', active: true },
                        { icon: <Search size={20} />, label: 'Browse', active: false },
                        { icon: <Plus size={22} />, label: 'New Job', active: false, primary: true },
                        { icon: <Clock size={20} />, label: 'Activity', active: false },
                        { icon: <User size={20} />, label: 'Profile', active: false },
                      ].map((tab) => (
                        <button
                          key={tab.label}
                          className={`flex flex-col items-center gap-0.5 px-2 py-1 ${
                            tab.primary
                              ? 'text-white'
                              : tab.active
                                ? 'text-primary'
                                : 'text-gray-400'
                          }`}
                        >
                          {tab.primary ? (
                            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center -mt-4 shadow-md">
                              {tab.icon}
                            </div>
                          ) : (
                            tab.icon
                          )}
                          <span className={`text-xs ${tab.primary ? 'text-primary font-semibold' : ''}`}>{tab.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Admin Sidebar */}
              <div>
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Admin Sidebar</h3>
                <div className="flex bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden max-w-3xl">
                  {/* Sidebar */}
                  <div className="w-56 bg-navy text-white p-4 space-y-6">
                    <div className="flex items-baseline gap-1 px-3">
                      <span className="text-lg font-bold text-primary">trash</span>
                      <span className="text-lg font-bold text-white">dash</span>
                    </div>
                    <nav className="space-y-1">
                      {[
                        { icon: <Home size={18} />, label: 'Dashboard', active: true },
                        { icon: <Truck size={18} />, label: 'Jobs', active: false },
                        { icon: <User size={18} />, label: 'Providers', active: false },
                        { icon: <CreditCard size={18} />, label: 'Payments', active: false },
                        { icon: <Eye size={18} />, label: 'Analytics', active: false },
                        { icon: <Settings size={18} />, label: 'Settings', active: false },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm cursor-pointer transition-colors ${
                            item.active
                              ? 'bg-white/10 text-white font-semibold'
                              : 'text-gray-400 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          {item.icon}
                          {item.label}
                        </div>
                      ))}
                    </nav>
                  </div>
                  {/* Content */}
                  <div className="flex-1 p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-xl font-bold text-gray-800">Dashboard</h2>
                      <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary-dark transition-colors">
                        <Plus size={16} /> New Job
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      {[
                        { label: 'Active Jobs', value: '24', change: '+3' },
                        { label: 'Revenue Today', value: '$2,847', change: '+12%' },
                        { label: 'Providers Online', value: '18', change: '+5' },
                      ].map((stat) => (
                        <div key={stat.label} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                          <p className="text-xs text-gray-500">{stat.label}</p>
                          <p className="text-2xl font-bold font-mono text-gray-800 mt-1">{stat.value}</p>
                          <p className="text-xs text-success font-semibold mt-1">{stat.change}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Section>

        </main>
      </div>
    </div>
  )
}

/* ──────────────────────────────────────────────────────────────
   Toggle Switch Sub-component
   ────────────────────────────────────────────────────────────── */
function ToggleDemo({ label, defaultOn = false }: { label: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn)
  return (
    <label className="flex items-center gap-3 cursor-pointer">
      <button
        role="switch"
        aria-checked={on}
        onClick={() => setOn(!on)}
        className={`relative w-10 h-6 rounded-full transition-colors duration-150 ${on ? 'bg-primary' : 'bg-gray-300'}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-150 ${on ? 'translate-x-4' : ''}`}
        />
      </button>
      <span className="text-sm text-gray-700">{label}</span>
    </label>
  )
}
