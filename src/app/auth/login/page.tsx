"use client"

import { useState, useEffect } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Disc, 
  ArrowRight, 
  Loader2, 
  Lock, 
  ShieldCheck, 
  User, 
  Plus, 
  ChevronRight,
  ShieldAlert,
  Zap,
  LockKeyhole
} from "lucide-react"

type Profile = { id: string, name: string, email: string, image?: string | null }

export default function Login() {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null)
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetch("/api/users")
      .then(res => res.json())
      .then(data => {
        setProfiles(data)
        setFetching(false)
      })
      .catch(() => setFetching(false))
  }, [])

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!selectedProfile || !password) return
    
    setLoading(true)
    setError("")
    
    const res = await signIn("credentials", {
      email: selectedProfile.email,
      password,
      redirect: false
    })

    if (res?.error) {
      setError("PIN_AUTH_FAILED: ACCESS_DENIED")
      setLoading(false)
    } else {
      router.push("/dashboard")
      router.refresh()
    }
  }

  return (
    <div className="min-h-screen bg-[#020617] text-[#f8fafc] flex items-center justify-center p-6 relative overflow-hidden font-sans">
      
      {/* 4K Cinematic Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-blue-600/10 blur-[150px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-emerald-600/5 blur-[150px] rounded-full" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.05] pointer-events-none" />
      </div>

      <motion.div 
        className="relative z-10 w-full max-w-5xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="text-center mb-16">
          <motion.div 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="inline-flex items-center gap-3 mb-6 bg-white/5 px-4 py-2 rounded-2xl border border-white/5"
          >
            <Disc className="text-blue-500 w-5 h-5 animate-spin-slow" />
            <span className="text-xs font-black uppercase tracking-[0.4em]">AuraDrive Identity Node</span>
          </motion.div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-4 uppercase leading-none">WHO_IS_SYNCING?</h1>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">IDENTIFY_YOUR_CLUSTER_TO_INITIALIZE_DRIVE</p>
        </div>

        <AnimatePresence mode="wait">
          {!selectedProfile ? (
            <motion.div 
              key="profile-grid"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
            >
              {fetching ? (
                <div className="col-span-full h-64 flex flex-col items-center justify-center gap-6 glass-card border-none">
                  <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-blue-400">CONNECTING_LOCAL_NODES...</p>
                </div>
              ) : profiles.length === 0 ? (
                <div className="col-span-full h-64 flex flex-col items-center justify-center gap-8 glass-card border-none bg-blue-600/5">
                  <p className="text-xl font-black uppercase tracking-widest text-slate-400">NO_IDENTITIES_FOUND</p>
                  <Link href="/auth/register" className="btn-pro h-16 px-12 group rounded-2xl shadow-blue-600/20">
                    INITIALIZE_NEW_SEQUENCE
                    <Plus className="ml-2 w-5 h-5" />
                  </Link>
                </div>
              ) : (
                <>
                  {profiles.map((profile, i) => (
                    <motion.div 
                      key={profile.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.1 }}
                      onClick={() => setSelectedProfile(profile)}
                      className="group cursor-pointer"
                    >
                      <div className="glass-card aspect-square p-8 flex flex-col items-center justify-center border-none hover:bg-white/[0.05] transition-all duration-700 hover:rotate-2 group-active:scale-95 group-hover:shadow-[0_0_80px_-20px_rgba(37,99,235,1)]">
                        <div className="w-24 h-24 rounded-[2.5rem] bg-[#020617] p-1 flex items-center justify-center mb-6 ring-4 ring-white/5 transition-all group-hover:ring-white/20">
                          {profile.image ? (
                            <img src={profile.image} className="w-full h-full rounded-[2.4rem] object-cover" />
                          ) : (
                            <User className="w-10 h-10 text-blue-500 group-hover:text-white transition-colors" />
                          )}
                        </div>
                        <h3 className="text-2xl font-black tracking-tighter uppercase mb-1 truncate w-full text-center group-hover:text-blue-400 transition-colors">{profile.name}</h3>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest group-hover:text-blue-200/40 transition-colors">AUTHORIZED_CORE</p>
                      </div>
                    </motion.div>
                  ))}
                  <Link href="/auth/register" className="group">
                    <div className="glass-card aspect-square p-8 flex flex-col items-center justify-center border-2 border-dashed border-white/5 hover:border-blue-500 transition-all duration-700 hover:bg-white/5">
                      <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 group-hover:bg-blue-600/20 group-hover:text-blue-400 transition-all">
                        <Plus className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-widest">ADD_POD</span>
                    </div>
                  </Link>
                </>
              )}
            </motion.div>
          ) : (
            <motion.div 
              key="pin-entry"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="max-w-md mx-auto"
            >
              <div className="glass-card p-12 text-center border-none shadow-2xl relative overflow-hidden bg-white/[0.03] rounded-[3rem]">
                <button 
                  onClick={() => { setSelectedProfile(null); setError(""); setPassword("") }} 
                  className="absolute top-8 left-8 p-3 hover:bg-white/5 rounded-xl text-slate-500 hover:text-white transition-all active:scale-90"
                >
                  <ChevronRight className="w-6 h-6 rotate-180" />
                </button>

                <div className="w-32 h-32 rounded-[3.5rem] bg-gradient-to-tr from-blue-600 to-emerald-500 p-1 mx-auto mb-8 shadow-2xl shadow-blue-500/20">
                  <div className="w-full h-full bg-[#020617] rounded-[3.3rem] flex items-center justify-center overflow-hidden">
                    {selectedProfile.image ? (
                      <img src={selectedProfile.image} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-4xl font-black">{selectedProfile.name.charAt(0)}</span>
                    )}
                  </div>
                </div>

                <h2 className="text-4xl font-black mb-2 tracking-tighter uppercase leading-none">{selectedProfile.name}</h2>
                <p className="text-xs text-blue-400 font-bold tracking-[0.4em] mb-10">CORE_SESSION_LOCKED</p>

                <form onSubmit={handleLogin} className="space-y-6">
                  {/* Clean PIN Form - No Overlays */}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-5 glass-card border-none bg-black/40 h-20 px-8 group focus-within:ring-2 focus-within:ring-blue-500 transition-all rounded-2xl">
                       <div className="relative">
                         <LockKeyhole className="w-7 h-7 text-blue-500 animate-pulse" />
                         <div className="absolute inset-0 bg-blue-500 blur-md opacity-30" />
                       </div>
                       <div className="h-8 w-px bg-white/10" />
                       <input 
                        autoFocus
                        type="password" 
                        placeholder="ENTER_CORE_PASSWORD" 
                        className="flex-1 bg-transparent border-none outline-none text-xl tracking-[0.3em] font-black placeholder:text-slate-700 placeholder:tracking-tighter"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                      />
                    </div>
                  </div>
                  
                  {error && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-center gap-2 text-red-500 font-black text-[10px] tracking-widest uppercase">
                      <ShieldAlert className="w-4 h-4" />
                      {error}
                    </motion.div>
                  )}

                  <button 
                    type="submit" 
                    disabled={loading || !password} 
                    className="btn-pro w-full h-20 text-xl rounded-2xl shadow-blue-600/20 active:scale-95 transition-all disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="w-10 h-10 animate-spin" /> : <div className="flex items-center gap-3 font-black uppercase text-sm tracking-widest">SYNCHRONIZE_NOW <ArrowRight className="w-5 h-5" /></div>}
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="mt-20 flex items-center justify-center gap-10 text-slate-700"
        >
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-4 h-4" />
            <span className="text-[10px] font-black uppercase tracking-widest">DRIVE_NODE_ACTIVE</span>
          </div>
          <div className="w-1.5 h-1.5 rounded-full bg-slate-800" />
          <div className="flex items-center gap-4">
            <Zap className="w-4 h-4 text-blue-500" />
            <span className="text-[10px] font-black uppercase tracking-widest">v4.2_ENCRYPTED</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}
