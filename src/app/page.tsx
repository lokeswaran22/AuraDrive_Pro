"use client"

import { useSession } from "next-auth/react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import { ArrowRight, Cloud, Lock, Zap, Disc, Sparkles, Shield, Cpu, LayoutGrid } from "lucide-react"

export default function Home() {
  const { status } = useSession()

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden bg-[#020617] selection:bg-blue-500">
      
      {/* Mesh Background Orbs (Pro) */}
      <div className="mesh-bg pointer-events-none">
        <div className="mesh-orb bg-blue-600/20 w-[60rem] h-[60rem] -top-[20%] -left-[20%] animate-pulse" />
        <div className="mesh-orb bg-emerald-600/10 w-[40rem] h-[40rem] bottom-[10%] right-[10%]" />
        <div className="mesh-orb bg-purple-600/10 w-[30rem] h-[30rem] top-[40%] left-[30%]" />
      </div>

      <nav className="fixed top-8 left-1/2 -translate-x-1/2 z-50 glass-card px-8 py-4 flex items-center gap-10 border-white/5">
        <div className="flex items-center gap-2 font-black text-xl">
          <Disc className="text-blue-500" /> AuraDrive <span className="text-[10px] text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded-full ml-1 font-black uppercase tracking-widest">PRO</span>
        </div>
        <div className="hidden md:flex items-center gap-6 text-xs font-black uppercase tracking-widest text-slate-500">
          <a href="#" className="hover:text-white transition-colors">Clusters</a>
          <a href="#" className="hover:text-white transition-colors">Pricing</a>
          <a href="#" className="hover:text-white transition-colors">Manifesto</a>
        </div>
        <div className="h-6 w-px bg-white/10 hidden md:block" />
        <Link href="/auth/login" className="text-xs font-black uppercase tracking-[0.2em] hover:text-blue-400 transition-colors">SIGN_IN</Link>
      </nav>

      <main className="text-center max-w-5xl z-10 pt-20">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full glass-card text-xs font-black tracking-widest text-blue-400 mb-12 border-blue-500/20 animate-in slide-in-from-top-4 duration-1000">
            <Sparkles className="w-4 h-4 animate-spin-slow" />
            AURADRIVE NODE ACTIVATED // v2.0 READY
          </div>
          
          <h1 className="text-6xl md:text-[8rem] font-black tracking-tighter leading-none mb-4 bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-slate-800">
            PERSONAL<br/>UNIVERSE
          </h1>
          <p className="text-xl text-slate-400 mb-12 max-w-2xl mx-auto leading-relaxed font-medium uppercase tracking-tight">
            Encrypted Cluster Storage with Advanced Sync Protocols. 
            Deploy Assets Instantly. Secure via Distributed Mesh Nodes.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            {status === "authenticated" ? (
              <Link href="/dashboard" className="btn-pro px-12 h-20 text-xl group rounded-[1.5rem] shadow-blue-600/40">
                ENTER_SYSTEM_DASHBOARD
                <ArrowRight className="ml-2 w-6 h-6 group-hover:translate-x-2 transition-transform duration-500" />
              </Link>
            ) : (
              <>
                <Link href="/auth/register" className="btn-pro px-12 h-20 text-xl group rounded-[1.5rem] shadow-[0_0_80px_-20px_rgba(59,130,246,0.6)]">
                  INITIALIZE_DRIVE
                  <ArrowRight className="ml-2 w-6 h-6 group-hover:translate-x-2 transition-transform duration-500" />
                </Link>
                <Link href="/auth/login" className="glass-card px-12 h-20 flex items-center gap-3 hover:bg-white/5 transition-colors font-black text-xl">
                  RETRIEVE_SESSION
                </Link>
              </>
            )}
          </div>
        </motion.div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-32 text-left"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.4 }}
        >
          <FeatureCard icon={<Cpu className="text-blue-400 w-8 h-8" />} title="MESH_STORAGE" desc="Optimized cluster-mode uploads ensuring zero data loss and lightning speeds." />
          <FeatureCard icon={<Shield className="text-emerald-400 w-8 h-8" />} title="CORE_SAFE" desc="End-to-end local encryption. Your patterns never leave your private nodes." />
          <FeatureCard icon={<LayoutGrid className="text-purple-400 w-8 h-8" />} title="CLUSTER_SYNC" desc="Google Drive inspired nested partitions with seamless mobile/web agility." />
        </motion.div>
      </main>

      <footer className="mt-32 pb-12 text-[10px] font-black tracking-[1em] text-slate-800 flex items-center gap-4">
        <div className="h-px w-20 bg-slate-800" />
        AURADRIVE PRO NODE #14CA92C4
        <div className="h-px w-20 bg-slate-800" />
      </footer>
    </div>
  )
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="glass-card p-8 group hover:-translate-y-2 transition-all duration-500">
      <div className="w-16 h-16 rounded-[1.25rem] bg-white/5 flex items-center justify-center mb-6 border border-white/5 group-hover:bg-blue-600 transition-all duration-500 group-hover:rotate-12 group-hover:scale-110">
        <div className="group-hover:text-white transition-colors">
          {icon}
        </div>
      </div>
      <h3 className="text-2xl font-black mb-3 tracking-tighter uppercase">{title}</h3>
      <p className="text-slate-500 leading-relaxed font-medium uppercase tracking-tighter text-sm">{desc}</p>
    </div>
  )
}
