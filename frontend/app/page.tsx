'use client';
import Link from 'next/link';
import { ArrowRight, Code2, Users, Zap, GitBranch, MessageSquare, Globe } from 'lucide-react';

const features = [
  {
    icon: Code2,
    title: 'Monaco Editor',
    desc: 'The same editor that powers VS Code — with syntax highlighting for 20+ languages.',
    color: 'from-violet-500/20 to-purple-500/20 border-violet-500/20',
    iconColor: 'text-violet-400',
  },
  {
    icon: Users,
    title: 'Real-Time Collaboration',
    desc: 'See other users\' cursors and edits instantly. Work together like you\'re in the same room.',
    color: 'from-cyan-500/20 to-blue-500/20 border-cyan-500/20',
    iconColor: 'text-cyan-400',
  },
  {
    icon: Zap,
    title: 'Sub-100ms Latency',
    desc: 'Powered by Socket.IO and Redis pub/sub for blazing-fast synchronization.',
    color: 'from-yellow-500/20 to-amber-500/20 border-yellow-500/20',
    iconColor: 'text-yellow-400',
  },
  {
    icon: GitBranch,
    title: 'Version History',
    desc: 'Auto-saved snapshots every 30 seconds. Restore any previous state with one click.',
    color: 'from-green-500/20 to-emerald-500/20 border-green-500/20',
    iconColor: 'text-green-400',
  },
  {
    icon: MessageSquare,
    title: 'Integrated Chat',
    desc: 'Communicate with your team without leaving the editor. Real-time messaging built in.',
    color: 'from-pink-500/20 to-rose-500/20 border-pink-500/20',
    iconColor: 'text-pink-400',
  },
  {
    icon: Globe,
    title: 'Private Rooms',
    desc: 'Create invite-only rooms and share a simple code. Full control over who can collaborate.',
    color: 'from-orange-500/20 to-red-500/20 border-orange-500/20',
    iconColor: 'text-orange-400',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gray-950 pt-16">
      {/* Hero */}
      <section className="relative overflow-hidden px-4 py-24 sm:px-6 lg:py-36">
        {/* Background glow */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-violet-600/10 blur-3xl" />
          <div className="absolute -top-20 left-1/4 h-[400px] w-[400px] rounded-full bg-cyan-600/8 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-1.5 text-sm text-violet-300">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-400 animate-pulse" />
            Real-time collaboration for developers
          </div>

          <h1 className="mb-6 text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
            Code together,{' '}
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
              in real time
            </span>
          </h1>

          <p className="mx-auto mb-10 max-w-2xl text-lg text-gray-400 leading-relaxed">
            A powerful collaborative code editor with Monaco, live cursors, integrated chat,
            and automatic version history — built for teams who ship.
          </p>

          <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/register"
              className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 px-7 py-3.5 text-sm font-semibold text-white shadow-xl shadow-violet-500/25 transition-all hover:scale-105 hover:shadow-violet-500/40"
            >
              Start coding for free
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-7 py-3.5 text-sm font-medium text-gray-300 transition-all hover:bg-white/5 hover:text-white"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* Editor Preview */}
      <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-gray-900 shadow-2xl shadow-black/40">
          {/* Fake titlebar */}
          <div className="flex items-center gap-2 border-b border-white/10 bg-gray-800/50 px-4 py-3">
            <span className="h-3 w-3 rounded-full bg-red-500/70" />
            <span className="h-3 w-3 rounded-full bg-yellow-500/70" />
            <span className="h-3 w-3 rounded-full bg-green-500/70" />
            <span className="ml-4 text-xs text-gray-500">main.tsx — CodeCollab</span>
          </div>
          <div className="grid grid-cols-4">
            {/* Fake sidebar */}
            <div className="border-r border-white/5 bg-gray-800/30 p-3">
              <div className="space-y-1">
                {['Alice', 'Bob', 'Carol'].map((name, i) => (
                  <div key={name} className="flex items-center gap-2 rounded-lg px-2 py-1.5">
                    <div
                      className="h-5 w-5 rounded-full text-[10px] font-bold text-white flex items-center justify-center"
                      style={{ background: ['#7c3aed', '#06b6d4', '#10b981'][i] }}
                    >
                      {name[0]}
                    </div>
                    <span className="text-xs text-gray-400">{name}</span>
                  </div>
                ))}
              </div>
            </div>
            {/* Fake code */}
            <div className="col-span-3 p-4 font-mono text-sm">
              <div className="space-y-1 text-gray-400">
                <div><span className="text-purple-400">import</span> <span className="text-cyan-400">React</span> <span className="text-purple-400">from</span> <span className="text-green-400">&apos;react&apos;</span>;</div>
                <div className="h-1" />
                <div><span className="text-purple-400">export default function</span> <span className="text-yellow-400">App</span><span className="text-white">()</span> {'{'}</div>
                <div className="pl-4"><span className="text-purple-400">return</span> <span className="text-white">(</span></div>
                <div className="pl-8"><span className="text-gray-500">&lt;</span><span className="text-red-400">div</span> <span className="text-cyan-300">className</span><span className="text-gray-500">=</span><span className="text-green-400">&quot;app&quot;</span><span className="text-gray-500">&gt;</span></div>
                <div className="pl-12 flex items-center gap-1">
                  <span className="text-gray-500">&lt;</span><span className="text-red-400">h1</span><span className="text-gray-500">&gt;</span>
                  <span className="bg-cyan-400/20 text-cyan-300 rounded px-0.5">Hello, World!</span>
                  <span className="text-gray-500">&lt;/</span><span className="text-red-400">h1</span><span className="text-gray-500">&gt;</span>
                  <span className="border-l-2 border-violet-400 h-4 animate-pulse ml-0.5" />
                </div>
                <div className="pl-8"><span className="text-gray-500">&lt;/</span><span className="text-red-400">div</span><span className="text-gray-500">&gt;</span></div>
                <div className="pl-4"><span className="text-white">);</span></div>
                <div>{'}'}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-12 text-center">
          <h2 className="mb-3 text-3xl font-bold text-white">Everything you need to collaborate</h2>
          <p className="text-gray-400">Built with NestJS, Redis, RabbitMQ, and Socket.IO under the hood.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className={`rounded-2xl border bg-gradient-to-br p-6 transition-all hover:-translate-y-1 hover:shadow-xl ${f.color}`}
            >
              <div className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 ${f.iconColor}`}>
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mb-2 text-base font-semibold text-white">{f.title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <h2 className="mb-4 text-3xl font-bold text-white">Ready to collaborate?</h2>
        <p className="mb-8 text-gray-400">Create your account in seconds. No credit card required.</p>
        <Link
          href="/register"
          className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 px-8 py-4 font-semibold text-white shadow-xl shadow-violet-500/25 transition-all hover:scale-105 hover:shadow-violet-500/40"
        >
          Get started for free
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 text-center text-sm text-gray-600">
        <p>© 2026 CodeCollab. Real-time collaborative editing for developers.</p>
      </footer>
    </div>
  );
}
