"use client"

import { useSession, signOut } from "next-auth/react"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  File, 
  Image as ImageIcon, 
  FileText, 
  Music, 
  Video, 
  UploadCloud, 
  LogOut, 
  Download, 
  Trash2, 
  LayoutGrid, 
  Disc, 
  FolderIcon, 
  FolderPlus,
  ChevronRight,
  Home,
  X,
  Maximize2,
  CheckCircle2,
  Search,
  Plus,
  Settings,
  Star,
  Users,
  Grid,
  List,
  User,
  ShieldAlert,
  Loader2,
  RefreshCcw,
  Undo2,
  AlertTriangle,
  UserCircle,
  Camera,
  CheckCircle,
  Zap,
  Users2,
  LogOut as LogOutIcon,
  UserCog
} from "lucide-react"

type AppFile = { id: string, name: string, size: number, type: string, url: string, createdAt: string, folderId: string | null, isStarred: boolean, isDeleted: boolean }
type AppFolder = { id: string, name: string, parentId: string | null, createdAt: string, isStarred: boolean, isDeleted: boolean }

export default function Dashboard() {
  const { data: session, status, update: updateSession } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const currentFolderId = searchParams.get("folder") || null
  const searchInputRef = useRef<HTMLInputElement>(null)

  const [activeTab, setActiveTab] = useState<"Home" | "Shared" | "Starred" | "Trash">("Home")
  const [files, setFiles] = useState<AppFile[]>([])
  const [folders, setFolders] = useState<AppFolder[]>([])
  const [uploading, setUploading] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [acting, setActing] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [newFolderName, setNewFolderName] = useState("")
  const [showFolderModal, setShowFolderModal] = useState(false)
  const [showProfileManager, setShowProfileManager] = useState(false)
  const [showConfirmTrashModal, setShowConfirmTrashModal] = useState(false)
  const [showConfirmDeleteModal, setShowConfirmDeleteModal] = useState(false)
  const [previewFile, setPreviewFile] = useState<AppFile | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  
  // Profile Management State
  const [newName, setNewName] = useState("")
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  
  // Selection state
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([])
  const [selectedFolderIds, setSelectedFolderIds] = useState<string[]>([])

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/login")
    if (status === "authenticated") {
      fetchData()
      setNewName(session?.user?.name || "")
      setAvatarPreview(session?.user?.image || null)
    }
  }, [status, router, currentFolderId, activeTab])

  const fetchData = async () => {
    setSyncing(true)
    try {
      const filesRes = await fetch(`/api/files?t=${Date.now()}`)
      const filesData = await filesRes.json()
      const foldersRes = await fetch(`/api/folders?t=${Date.now()}`)
      const foldersData = await foldersRes.json()
      
      let fFiles: AppFile[] = []
      let fFolders: AppFolder[] = []

      if (activeTab === "Home") {
        fFiles = (filesData || []).filter((f: any) => {
          const isAtRoot = !f.folderId && !currentFolderId
          const isInFolder = f.folderId === currentFolderId
          return (isAtRoot || isInFolder) && !f.isDeleted
        })
        fFolders = (foldersData || []).filter((f: any) => {
          const isAtRoot = !f.parentId && !currentFolderId
          const isInFolder = f.parentId === currentFolderId
          return (isAtRoot || isInFolder) && !f.isDeleted
        })
      } else if (activeTab === "Starred") {
        fFiles = (filesData || []).filter((f: any) => f.isStarred && !f.isDeleted)
        fFolders = (foldersData || []).filter((f: any) => f.isStarred && !f.isDeleted)
      } else if (activeTab === "Trash") {
        fFiles = (filesData || []).filter((f: any) => f.isDeleted)
        fFolders = (foldersData || []).filter((f: any) => f.isDeleted)
      }

      setFiles(fFiles)
      setFolders(fFolders)
      setSelectedFileIds([])
      setSelectedFolderIds([])
    } catch (error) { console.error(error) }
    finally { setTimeout(() => setSyncing(false), 500) }
  }

  const handleUpdateProfile = async () => {
    setActing(true)
    try {
      const res = await fetch("/api/users/update", {
        method: "PATCH",
        body: JSON.stringify({ name: newName, image: avatarPreview }),
        headers: { "Content-Type": "application/json" }
      })
      if (res.ok) {
        await updateSession({ name: newName, image: avatarPreview })
        setShowProfileManager(false)
        router.refresh()
      }
    } catch (error) { console.error(error) }
    finally { setActing(false) }
  }

  const handleToggleStar = async (id: string, type: 'file' | 'folder', currentlyStarred: boolean) => {
    try {
      const res = await fetch(`/api/${type}s/${id}/star`, {
        method: 'PATCH',
        body: JSON.stringify({ isStarred: !currentlyStarred }),
        headers: { "Content-Type": "application/json" }
      })
      if (res.ok) fetchData()
    } catch (error) { console.error(error) }
  }

  const handleUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    setUploading(true)
    const formData = new FormData()
    for (let i = 0; i < fileList.length; i++) formData.append("file", fileList[i])
    if (currentFolderId) formData.append("folderId", currentFolderId)
    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData })
      if (res.ok) fetchData()
    } finally {
      setUploading(false)
      setDragActive(false)
    }
  }

  const handleCreateFolder = async () => {
    if (!newFolderName) return
    try {
      const res = await fetch("/api/folders", {
        method: "POST",
        body: JSON.stringify({ name: newFolderName, parentId: currentFolderId }),
        headers: { "Content-Type": "application/json" }
      })
      if (res.ok) {
        setNewFolderName("")
        setShowFolderModal(false)
        fetchData()
      }
    } catch (error) { console.error(error) }
  }

  const toggleFileSelect = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setSelectedFileIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])
  }

  const toggleFolderSelect = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setSelectedFolderIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])
  }

  const handleBulkMoveToTrash = async () => {
    setActing(true)
    try {
      const res = await fetch("/api/bulk-trash", {
        method: "POST",
        body: JSON.stringify({ fileIds: selectedFileIds, folderIds: selectedFolderIds, isDeleted: true }),
        headers: { "Content-Type": "application/json" }
      })
      if (res.ok) { setShowConfirmTrashModal(false); fetchData() }
    } catch (error) { console.error(error) }
    finally { setActing(false) }
  }

  const handleBulkRestore = async () => {
    setActing(true)
    try {
      const res = await fetch("/api/bulk-trash", {
        method: "POST",
        body: JSON.stringify({ fileIds: selectedFileIds, folderIds: selectedFolderIds, isDeleted: false }),
        headers: { "Content-Type": "application/json" }
      })
      if (res.ok) { fetchData() }
    } catch (error) { console.error(error) }
    finally { setActing(false) }
  }

  const handleBulkDelete = async () => {
    setActing(true)
    try {
      const res = await fetch("/api/bulk-delete", {
        method: "POST",
        body: JSON.stringify({ fileIds: selectedFileIds, folderIds: selectedFolderIds }),
        headers: { "Content-Type": "application/json" }
      })
      if (res.ok) { setShowConfirmDeleteModal(false); fetchData() }
    } catch (error) { console.error(error) }
    finally { setActing(false) }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true)
    else if (e.type === "dragleave") setDragActive(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation();
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) handleUpload(e.dataTransfer.files)
  }

  const getThumbnail = (file: AppFile) => {
    if (file.type.startsWith("image/")) return <img src={file.url} alt={file.name} className="w-full h-full object-cover" />
    if (file.type.startsWith("video/")) return <Video className="text-blue-400 w-10 h-10" />
    if (file.type.startsWith("audio/")) return <Music className="text-emerald-400 w-10 h-10" />
    if (file.type.includes("pdf")) return <FileText className="text-rose-400 w-10 h-10" />
    return <File className="text-slate-400 w-10 h-10" />
  }

  const renderPreviewContent = (file: AppFile) => {
    if (file.type.startsWith("image/")) return <img src={file.url} alt={file.name} className="max-w-full max-h-[70vh] rounded-2xl shadow-2xl border border-white/10" />
    if (file.type.startsWith("video/")) return <video src={file.url} controls autoPlay className="max-w-full max-h-[70vh] rounded-2xl shadow-2xl border border-white/10" />
    if (file.type.startsWith("audio/")) return (<div className="glass-card p-12 flex flex-col items-center gap-6"><Music className="w-20 h-20 text-emerald-400" /><p className="text-xl font-bold uppercase tracking-tight">{file.name}</p><audio src={file.url} controls className="w-full" /></div>)
    if (file.type.includes("pdf")) return <iframe src={file.url} className="w-full h-[75vh] rounded-2xl bg-white/90" title={file.name} />
    return (<div className="glass-card p-16 flex flex-col items-center gap-6"><File className="w-24 h-24 text-slate-500" /><p className="text-xl font-bold uppercase tracking-tighter">{file.name}</p><p className="text-slate-400 text-center uppercase tracking-widest text-[10px]">Preview Not Available</p><a href={file.url} download={file.name} className="btn-pro mt-4 px-10">Download</a></div>)
  }

  const filteredFiles = files.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()))
  const filteredFolders = folders.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()))
  const totalSelected = selectedFileIds.length + selectedFolderIds.length

  const handleMobileSearch = () => { if (searchInputRef.current) { searchInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => { searchInputRef.current?.focus() }, 500) } }

  if (status === "loading") return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#020617]">
      <div className="relative w-24 h-24"><div className="absolute inset-0 rounded-full border-2 border-blue-500/10" /><div className="absolute inset-0 rounded-full border-2 border-t-blue-500 animate-spin" /></div>
      <p className="mt-8 text-blue-400 font-bold tracking-[0.5em] text-[10px] animate-pulse uppercase">Syncing_Identity_Node</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#020617] text-[#f8fafc] flex flex-col md:flex-row relative overflow-hidden" onDragOver={handleDrag}>
      <div className="mesh-bg pointer-events-none">
        <div className="mesh-orb bg-blue-600/10 w-[40rem] h-[40rem] -top-[10%] -left-[10%] animate-pulse" />
        <div className="mesh-orb bg-emerald-600/5 w-[30rem] h-[30rem] bottom-[10%] right-[10%]" />
      </div>

      <AnimatePresence>
        {showConfirmTrashModal && (
          <ConfirmModal title="Move to Trash" message={`Are you sure you want to move ${totalSelected} items to the trash cluster?`} confirmText={acting ? "SYNCING..." : "MOVE_TO_TRASH"} onConfirm={handleBulkMoveToTrash} onCancel={() => setShowConfirmTrashModal(false)} loading={acting} type="warning" />
        )}
        {showConfirmDeleteModal && (
          <ConfirmModal title="Nuclear Purge" message={`WARNING: You are about to permanently purge ${totalSelected} items. This action is irreversible.`} confirmText={acting ? "SYNCING..." : "PURGE_FOREVER"} onConfirm={handleBulkDelete} onCancel={() => setShowConfirmDeleteModal(false)} loading={acting} type="danger" />
        )}
      </AnimatePresence>

      <aside className="hidden md:flex flex-shrink-0 w-80 h-screen flex-col p-8 sticky top-0 bg-[#020617]/50 backdrop-blur-3xl border-r border-white/5 z-50">
        <div className="flex items-center gap-4 mb-14 px-2 cursor-pointer transition-all hover:scale-105 active:scale-95" onClick={() => { setActiveTab("Home"); router.push('/dashboard') }}>
          <div className="bg-blue-600 p-2.5 rounded-[1.2rem] shadow-[0_10px_30px_rgba(37,99,235,0.3)]"><Disc className="text-white w-7 h-7" /></div>
          <span className="text-3xl font-black tracking-tighter uppercase whitespace-nowrap">AuraDrive</span>
        </div>
        
        <nav className="flex-1 space-y-3 overflow-y-auto no-scrollbar pb-10">
          <SidebarTab icon={<Home className="w-5 h-5" />} label="Root Cluster" active={activeTab === "Home"} onClick={() => { setActiveTab("Home"); router.push('/dashboard') }} />
          <SidebarTab icon={<Star className="w-5 h-5" />} label="Starred Pods" active={activeTab === "Starred"} onClick={() => setActiveTab("Starred")} />
          <SidebarTab icon={<Trash2 className="w-5 h-5" />} label="Trash Vault" active={activeTab === "Trash"} onClick={() => setActiveTab("Trash")} />
          
          <div className="pt-12 pb-5 px-5 flex items-center gap-3"><div className="h-px flex-1 bg-white/5" /><span className="text-[9px] font-black text-slate-700 uppercase tracking-[0.5em]">Auth_Nodes</span></div>
          
          <SidebarTab icon={<Users2 className="w-5 h-5" />} label="Switch Profile" onClick={() => router.push('/auth/login')} />
          <SidebarTab icon={<LogOutIcon className="w-5 h-5 text-red-500/80" />} label="End Session" onClick={() => signOut()} />

          <div className="pt-12 pb-5 px-5 flex items-center gap-3"><div className="h-px flex-1 bg-white/5" /><span className="text-[9px] font-black text-slate-700 uppercase tracking-[0.5em]">Capacity_Info</span></div>
          <div className="glass-card p-6 mx-2 border-none bg-white/[0.03] rounded-[2rem]">
            <div className="flex justify-between text-[10px] mb-4"><span className="text-slate-500 font-black uppercase tracking-widest">GLOBAL_SYNC</span><span className="text-blue-400 font-black">{(files.reduce((a, b) => a + b.size, 0) / 1024 / 1024).toFixed(1)} MB</span></div>
            <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden"><div className="h-full bg-blue-500 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.6)]" style={{ width: '15%' }} /></div>
          </div>
        </nav>

        <div className="pt-8">
          <button className="w-full glass-card p-6 hover:bg-white/10 flex items-center gap-4 transition-all duration-500 group border-none bg-white/[0.04] rounded-[2.2rem]" onClick={() => setShowProfileManager(true)}>
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-emerald-500 p-0.5 shadow-2xl transition-all group-hover:scale-110">
              <div className="w-full h-full bg-[#020617] rounded-[0.98rem] flex items-center justify-center font-black text-base uppercase overflow-hidden">
                {session?.user?.image ? <img src={session.user.image} className="w-full h-full object-cover" /> : session?.user?.name?.charAt(0)}
              </div>
            </div>
            <div className="flex-1 text-left overflow-hidden"><p className="text-[9px] font-black uppercase tracking-widest text-slate-600 mb-1">Authenticated</p><p className="text-md font-black truncate uppercase tracking-tighter">{session?.user?.name}</p></div>
            <UserCog className="w-5 h-5 text-slate-700 transition-all group-hover:text-blue-400 group-hover:rotate-12" />
          </button>
        </div>
      </aside>

      <main className="flex-1 min-h-screen h-screen overflow-y-auto overflow-x-hidden flex flex-col p-6 md:p-14 relative z-10" onDragOver={handleDrag} onDrop={handleDrop} onDragLeave={handleDrag}>
        <div className="w-full max-w-[1400px] mx-auto flex flex-col min-h-full">
          <header className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-8 mb-20 flex-shrink-0">
            <div className="flex-1 max-w-2xl relative group drop-shadow-[0_20px_40px_rgba(0,0,0,0.5)]"><Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-700 transition-all group-focus-within:text-blue-500 group-focus-within:scale-110" /><input ref={searchInputRef} type="text" placeholder="SECURE_CLUSTER_QUERY..." className="input-pro pl-16 w-full h-18 text-xl font-black tracking-tight border-none bg-white/[0.03] rounded-[1.8rem]" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} /></div>
            <div className="flex items-center gap-4">
              <button onClick={() => setShowFolderModal(true)} className="glass-card hover:bg-white/10 px-8 h-18 flex items-center gap-5 text-xs font-black uppercase tracking-widest border-none bg-white/[0.03] transition-all rounded-[1.8rem]"><FolderPlus className="w-6 h-6 text-blue-400" /> <span className="hidden lg:block">INIT_CLUSTER</span></button>
              <label className="btn-pro h-18 px-12 cursor-pointer group shadow-[0_20px_40px_-5px_rgba(37,99,235,0.4)] rounded-[1.8rem]"><UploadCloud className="w-7 h-7 animate-pulse" /> <span className="font-black uppercase tracking-widest text-sm">{uploading ? "SYNCING..." : "UPLOAD_DATA"}</span><input type="file" multiple className="hidden" onChange={(e) => handleUpload(e.target.files)} disabled={uploading} /></label>
            </div>
          </header>

          <div className="mb-16 flex flex-col gap-4 flex-shrink-0">
            <div className="flex items-center gap-6 overflow-hidden"><h2 className="text-7xl md:text-9xl font-black tracking-tighter uppercase whitespace-nowrap leading-none">{activeTab === "Home" ? (currentFolderId ? "CLUSTER_POD" : "ROOT_CORE") : activeTab}</h2><div className="h-0.5 flex-1 bg-gradient-to-r from-white/10 to-transparent" /></div>
            <div className="flex items-center gap-6 text-[11px] font-black uppercase tracking-[0.6em] text-slate-600"><button onClick={() => { setActiveTab("Home"); router.push('/dashboard') }} className="hover:text-blue-400 transition-colors">MAIN_CORE_POD</button>{currentFolderId && (<><ChevronRight className="w-4 h-4 text-slate-800" /><span className="text-blue-500 font-black">ACTIVE_SEQUENCE_NODE</span></>)}</div>
          </div>

          <div className="flex-1">
            {(syncing && files.length === 0) ? (<div className="flex-1 flex flex-col items-center justify-center h-full min-h-[40vh]"><Loader2 className="w-20 h-20 text-blue-500 animate-spin opacity-10" /></div>) : (filteredFiles.length === 0 && filteredFolders.length === 0) ? (
              <div className="glass-card py-48 flex flex-col items-center justify-center text-center border-none bg-white/[0.02] rounded-[4rem]">
                <div className="w-36 h-36 bg-blue-500/5 rounded-[4rem] flex items-center justify-center mb-12 border border-blue-500/10"><RefreshCcw className="w-14 h-14 text-blue-400 opacity-20 rotate-in-progress" /></div>
                <h3 className="text-6xl font-black mb-6 tracking-tighter uppercase">{activeTab} INACTIVE</h3>
                <p className="text-slate-600 uppercase tracking-widest text-[10px] font-black px-12 max-w-sm">SYSTEM_READY: Awaiting Authorized Distributed Data Sequence Transmission to initialize Pods.</p>
              </div>
            ) : (
              <div className="space-y-20 pb-40">
                {filteredFolders.length > 0 && (
                  <section>
                    <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.7em] mb-12 flex items-center gap-8"><Zap className="w-4 h-4 text-blue-500" /> CLUSTERS // {filteredFolders.length} <div className="h-px flex-1 bg-white/5" /></h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
                      {filteredFolders.map(f => (
                        <motion.div key={f.id} className={`glass-card p-8 group flex items-center gap-6 cursor-pointer relative border-2 transition-all duration-700 rounded-[2.2rem] ${selectedFolderIds.includes(f.id) ? 'border-blue-500 bg-blue-600/10 shadow-[0_0_100px_-20px_rgba(37,99,235,0.4)]' : 'border-white/5 hover:border-blue-500/50 shadow-none bg-white/[0.03]'}`} onClick={() => router.push(`/dashboard?folder=${f.id}`)}>
                          <div className="p-4 rounded-[1.2rem] text-slate-700 bg-white/5 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500 shadow-xl" onClick={(e) => toggleFolderSelect(f.id, e)}>{selectedFolderIds.includes(f.id) ? <CheckCircle2 className="w-8 h-8" /> : <FolderIcon className="w-8 h-8" />}</div>
                          <div className="flex-1 min-w-0"><p className="font-black truncate text-[17px] uppercase tracking-tighter">{f.name}</p></div>
                        </motion.div>
                      ))}
                    </div>
                  </section>
                )}
                {filteredFiles.length > 0 && (
                  <section>
                    <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.7em] mb-12 flex items-center gap-8"><Disc className="w-4 h-4 text-blue-500 animate-spin-slow" /> ENCRYPTED_VAULT // {filteredFiles.length} <div className="h-px flex-1 bg-white/5" /></h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4 gap-10">
                      {filteredFiles.map((f, i) => (
                        <motion.div key={f.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className={`glass-card p-6 group relative cursor-pointer border-2 transition-all duration-700 hover:-translate-y-4 rounded-[2.8rem] ${selectedFileIds.includes(f.id) ? 'border-blue-500 bg-blue-600/10 shadow-[0_50px_120px_-30px_rgba(37,99,235,0.6)]' : 'border-white/5 hover:border-blue-500/40 shadow-none bg-white/[0.03]'}`} onClick={() => setPreviewFile(f)}>
                          <div className="w-full aspect-square rounded-[2.2rem] bg-[#020617] flex items-center justify-center mb-8 overflow-hidden relative border border-white/5 group-hover:scale-[1.05] transition-all duration-700 shadow-2xl">
                            {getThumbnail(f)}
                            <button onClick={(e) => toggleFileSelect(f.id, e)} className={`absolute top-6 left-6 z-20 transition-all duration-500 ${selectedFileIds.includes(f.id) ? 'opacity-100 scale-125' : 'opacity-0 scale-50 group-hover:opacity-100 group-hover:scale-100'}`}><CheckCircle2 className={`w-14 h-14 ${selectedFileIds.includes(f.id) ? 'text-blue-500 fill-blue-600/20' : 'text-white/20'}`} /></button>
                            <button onClick={(e) => { e.stopPropagation(); handleToggleStar(f.id, 'file', f.isStarred) }} className={`absolute top-6 right-6 z-20 p-4 rounded-[1.5rem] transition-all duration-500 ${f.isStarred ? 'bg-yellow-500 text-black shadow-[0_0_50px_rgba(234,179,8,0.6)] scale-110' : 'bg-black/60 text-white/40 opacity-0 group-hover:opacity-100 hover:text-yellow-500 hover:scale-110'}`}><Star className={`w-6 h-6 ${f.isStarred ? 'fill-current' : ''}`} /></button>
                          </div>
                          <div className="px-3 flex items-center justify-between gap-6 pb-4">
                            <div className="flex-1 min-w-0"><h4 className="font-black truncate text-[1.5rem] leading-none uppercase tracking-tighter mb-3">{f.name}</h4><p className="text-[10px] text-slate-700 font-black tracking-[0.5em] uppercase">{(f.size / 1024).toFixed(0)} KB POD_READY</p></div>
                            <a href={f.url} download={f.name} onClick={(e) => e.stopPropagation()} className="p-5 glass-card bg-white/5 hover:bg-blue-600 hover:text-white hover:shadow-[0_20px_40px_rgba(37,99,235,0.3)] transition-all rounded-[2rem] border-none"><Download className="w-6 h-6" /></a>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      <AnimatePresence>
        {totalSelected > 0 && (
          <motion.div initial={{ y: 200, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 200, opacity: 0 }} className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[300] glass-card px-16 py-8 flex items-center gap-16 bg-blue-600 border-none shadow-[0_60px_150px_-20px_rgba(37,99,235,0.9)] rounded-[4rem]">
            <div className="flex flex-col items-center"><span className="text-6xl font-black text-white">{totalSelected}</span><span className="text-[11px] font-black uppercase tracking-[0.4em] opacity-60 h-3 flex items-center">Assets</span></div>
            <div className="h-16 w-px bg-white/20" /><div className="flex items-center gap-10"><button onClick={() => { setSelectedFileIds([]); setSelectedFolderIds([]); }} className="font-black text-[12px] uppercase tracking-[0.4em] text-white/50 hover:text-white transition-colors">Abort</button>{activeTab === "Trash" ? (<div className="flex items-center gap-6"><button onClick={handleBulkRestore} disabled={acting} className="btn-pro bg-white text-blue-600 px-12 h-20 rounded-[2.2rem] flex items-center gap-4 font-black text-sm uppercase tracking-[0.1em] shadow-2xl transition-all hover:scale-105 active:scale-95">{acting ? <Loader2 className="w-6 h-6 animate-spin"/> : <Undo2 className="w-6 h-6" />} RESTORE_NODE</button><button onClick={() => setShowConfirmDeleteModal(true)} className="btn-pro bg-red-600 text-white px-12 h-20 rounded-[2.2rem] flex items-center gap-4 font-black text-sm uppercase tracking-[0.1em] shadow-2xl hover:bg-red-700 transition-all hover:scale-105 active:scale-95"><Trash2 className="w-6 h-6" /> PERMANENT_PURGE</button></div>) : (<button onClick={() => setShowConfirmTrashModal(true)} className="btn-pro bg-white text-blue-600 hover:bg-red-500 hover:text-white px-14 h-20 rounded-[2.2rem] flex items-center gap-4 font-black text-sm uppercase tracking-[0.1em] transition-all duration-700 shadow-2xl hover:scale-105 active:scale-95"><Trash2 className="w-6 h-6" /> MOVE_TO_TRASH</button>)}</div>
          </motion.div>
        )}
      </AnimatePresence>

      <nav className="md:hidden mobile-nav bg-[#020617]/98 backdrop-blur-[100px] border-t border-white/5 h-28 z-[100]">
        <MobileNavBtn icon={<Home className="w-6 h-6" />} onClick={() => { setActiveTab("Home"); router.push('/dashboard') }} label="Root" active={activeTab === "Home"} />
        <MobileNavBtn icon={activeTab === "Trash" ? <Trash2 className="w-6 h-6 text-red-500" /> : syncing ? <Loader2 className="w-6 h-6 animate-spin text-blue-400" /> : <LayoutGrid className="w-6 h-6" />} onClick={() => { if(activeTab === "Trash") setActiveTab("Home"); else setActiveTab("Trash") }} label={activeTab === "Trash" ? "Trash" : "Pods"} active={activeTab === "Trash"} />
        <div className="relative -top-10"><label className="w-20 h-20 bg-blue-600 rounded-[2.5rem] flex items-center justify-center shadow-[0_0_60px_rgba(37,99,235,0.7)] border-4 border-[#020617] cursor-pointer active:scale-90 transition-all"><Plus className="text-white w-10 h-10" /><input type="file" multiple className="hidden" onChange={(e) => handleUpload(e.target.files)} /></label></div>
        <MobileNavBtn icon={<Settings className="w-6 h-6" />} onClick={() => setShowProfileManager(true)} label="User" />
        <MobileNavBtn icon={<Users2 className="w-6 h-6" />} onClick={() => router.push('/auth/login')} label="Nodes" />
      </nav>

      <AnimatePresence>
        {showProfileManager && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[650] bg-[#020617] backdrop-blur-[120px] flex items-center justify-center p-8" onClick={() => setShowProfileManager(false)}>
             <motion.div initial={{ scale: 0.9, y: 50 }} animate={{ scale: 1, y: 0 }} className="glass-card w-full max-w-xl p-16 flex flex-col border-none bg-white/[0.03] rounded-[5rem]" onClick={e => e.stopPropagation()}>
                <div className="mb-14"><h3 className="text-6xl font-black tracking-tighter mb-4 uppercase">Identity_Lab</h3><p className="text-[12px] font-black tracking-[0.6em] text-slate-600 uppercase">Modify Distributed Authentication Patterns</p></div>
                <div className="space-y-12"><div className="flex flex-col items-center gap-8 mb-4"><div className="relative group"><div className="w-40 h-40 rounded-[4.5rem] bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden transition-all duration-700 shadow-2xl group-hover:border-blue-500/50 group-hover:scale-105">{avatarPreview ? <img src={avatarPreview} className="w-full h-full object-cover" /> : <UserCircle className="w-20 h-20 text-slate-800" />}</div><label className="absolute -bottom-3 -right-3 w-14 h-14 bg-blue-600 rounded-[1.5rem] flex items-center justify-center cursor-pointer shadow-2xl shadow-blue-600/50 hover:scale-110 active:scale-95 transition-all"><Camera className="w-6 h-6 text-white" /><input type="file" className="hidden" accept="image/*" onChange={(e) => { const file = e.target.files?.[0]; if(file) { const reader = new FileReader(); reader.onloadend = () => setAvatarPreview(reader.result as string); reader.readAsDataURL(file) } }} /></label></div><p className="text-[11px] font-black text-slate-700 uppercase tracking-widest">Update_Identification_Image</p></div><div className="space-y-4"><label className="text-[11px] font-black text-slate-600 uppercase tracking-[0.5em] ml-4">Current_Identity_Name</label><input className="input-pro w-full h-20 text-3xl tracking-tighter uppercase font-black px-10 bg-white/5 border-none focus:bg-white/10 rounded-[2.2rem]" placeholder={session?.user?.name || "IDENTIFY_POD"} value={newName} onChange={e => setNewName(e.target.value)} /></div></div>
                <div className="grid grid-cols-2 gap-6 mt-20"><button onClick={() => setShowProfileManager(false)} className="h-22 glass-card bg-white/5 hover:bg-white/10 font-black text-[11px] uppercase tracking-widest text-slate-600 border-none transition-all rounded-[2.2rem]">ABORT</button><button onClick={handleUpdateProfile} disabled={acting} className="h-22 btn-pro bg-blue-600 text-white shadow-blue-600/40 font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-4 hover:scale-[1.03] transition-all active:scale-95 rounded-[2.2rem]">{acting ? <Loader2 className="w-6 h-6 animate-spin" /> : <CheckCircle className="w-6 h-6" />} COMMIT_CHANGES</button></div>
                <div className="mt-14 pt-14 border-t border-white/5 flex flex-col gap-4">
                   <button onClick={() => router.push('/auth/login')} className="w-full h-20 flex items-center justify-center gap-6 rounded-[2.2rem] font-black uppercase tracking-widest text-[10px] text-blue-400 hover:bg-white/5 border border-white/5 transition-all"><Users2 className="w-5 h-5" /> Switch_Identity_Node</button>
                   <button onClick={() => signOut()} className="w-full h-20 flex items-center justify-center gap-6 rounded-[2.2rem] font-black uppercase tracking-widest text-[10px] text-red-500/80 hover:bg-red-500/10 border border-red-500/10 transition-all font-black"><LogOut className="w-5 h-5" /> Terminate_Global_Session</button>
                </div>
             </motion.div>
          </motion.div>
        )}
        {showFolderModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[400] bg-[#020617]/99 backdrop-blur-3xl flex items-center justify-center p-8">
            <motion.div initial={{ scale: 0.9, y: 30 }} animate={{ scale: 1, y: 0 }} className="glass-card w-full max-w-lg p-16 space-y-12 border-none bg-white/[0.04] rounded-[5rem]"><div><h3 className="text-6xl font-black tracking-tighter mb-4 uppercase text-blue-500">New Cluster</h3><p className="text-[11px] font-black tracking-widest text-slate-600 uppercase">Initialize Atomic Partition Node</p></div><input autoFocus className="input-pro w-full h-22 text-4xl tracking-tighter uppercase font-black px-10 bg-black/40 border-none rounded-[2.5rem]" placeholder="POD_ID" value={newFolderName} onChange={e => setNewFolderName(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleCreateFolder()} /><div className="grid grid-cols-2 gap-6"><button onClick={() => setShowFolderModal(false)} className="h-20 glass-card hover:bg-white/5 font-black text-[11px] uppercase tracking-widest text-slate-700 border-none rounded-[2.5rem]">ABORT</button><button onClick={handleCreateFolder} className="h-20 btn-pro text-sm shadow-blue-600/40 rounded-[2.5rem]">INITIALIZE</button></div></motion.div>
          </motion.div>
        )}
        {previewFile && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[500] bg-black/99 backdrop-blur-[180px] flex flex-col items-center justify-center p-8" onClick={() => setPreviewFile(null)}>
            <button onClick={() => setPreviewFile(null)} className="absolute top-16 right-16 p-8 bg-white/5 hover:bg-red-600 hover:rotate-90 rounded-[3rem] transition-all duration-700 text-white z-[510] active:scale-90 shadow-2xl"><X className="w-10 h-10" /></button><motion.div className="w-full max-w-7xl h-full flex items-center justify-center z-10" onClick={e => e.stopPropagation()}>{renderPreviewContent(previewFile)}</motion.div><motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2, duration: 1, ease: [0.16, 1, 0.3, 1] }} className="glass-card p-14 md:px-20 md:py-16 mt-16 flex flex-col md:flex-row items-center gap-16 border-none bg-black/40 backdrop-blur-3xl shadow-[0_0_150px_-20px_rgba(37,99,235,0.6)] relative z-10 w-full max-w-5xl rounded-[4rem]" onClick={e => e.stopPropagation()}><div className="text-center md:text-left flex-1 min-w-0"><p className="text-[12px] font-black text-blue-500 uppercase tracking-[0.8em] mb-6 flex items-center gap-4 animate-pulse"><Zap className="w-6 h-6 fill-current"/> DECRYPTION_ACTIVE</p><p className="text-5xl font-black tracking-tighter mb-3 truncate uppercase leading-none">{previewFile.name}</p></div><div className="flex items-center gap-6"><button onClick={() => handleToggleStar(previewFile.id, 'file', previewFile.isStarred)} className={`p-8 rounded-[2.5rem] glass-card transition-all duration-700 border-none ${previewFile.isStarred ? 'bg-yellow-500 text-black shadow-[0_0_80px_-10px_rgba(234,179,8,0.8)] scale-125' : 'bg-white/5 text-slate-700 hover:text-white'}`}><Star className={`w-10 h-10 ${previewFile.isStarred ? 'fill-current' : ''}`} /></button><a href={previewFile.url} download={previewFile.name} className="btn-pro h-24 px-20 rounded-[3rem] font-black uppercase text-sm tracking-[0.3em] shadow-blue-600/60 hover:scale-105 active:scale-95 transition-all">DOWNLOAD_LOCAL</a></div></motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function ConfirmModal({ title, message, confirmText, onConfirm, onCancel, type = "warning", loading = false }: any) {
  const isDanger = type === "danger"
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[700] bg-[#020617]/99 backdrop-blur-[150px] flex items-center justify-center p-8" onClick={onCancel}>
      <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="glass-card max-w-xl w-full p-20 flex flex-col items-center text-center relative border-none bg-white/[0.03] rounded-[5rem]" onClick={e => e.stopPropagation()}><div className={`w-36 h-36 rounded-[4.5rem] flex items-center justify-center mb-16 transition-all duration-1000 ${isDanger ? 'bg-red-600/20 text-red-500 shadow-[0_0_120px_-10px_rgba(239,44,44,0.5)] scale-110' : 'bg-blue-600/10 text-blue-500 animate-pulse shadow-[0_0_120px_-10px_rgba(37,99,235,0.5)]'}`}><AlertTriangle className="w-18 h-18" /></div><h3 className="text-7xl font-black mb-8 tracking-tighter uppercase leading-none">{title}</h3><p className="text-slate-600 font-bold mb-20 uppercase tracking-[0.3em] text-[11px] leading-relaxed px-10">{message}</p><div className="grid grid-cols-2 gap-8 w-full"><button onClick={onCancel} className="h-24 glass-card hover:bg-white/5 font-black text-[12px] uppercase tracking-widest transition-all text-slate-700 border-none rounded-[2.5rem]">ABORT_OP</button><button onClick={onConfirm} disabled={loading} className={`h-24 rounded-[2.5rem] font-black text-[12px] uppercase tracking-widest transition-all flex items-center justify-center gap-4 shadow-2xl hover:scale-110 active:scale-90 ${isDanger ? 'bg-red-600 text-white hover:bg-red-700 shadow-red-600/50' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/50'}`}>{loading ? <Loader2 className="w-6 h-6 animate-spin" /> : null} {confirmText}</button></div></motion.div>
    </motion.div>
  )
}

function SidebarTab({ icon, label, active = false, onClick }: any) {
  return (
    <button onClick={onClick} className={`w-full flex items-center gap-8 px-8 py-6 rounded-[2.8rem] font-black text-base transition-all duration-700 relative group overflow-hidden ${active ? 'bg-blue-600 text-white shadow-[0_40px_80px_-20px_rgba(37,99,235,0.6)] scale-[1.05] translate-x-2' : 'text-slate-700 hover:text-white hover:bg-white/5'}`}>
      <div className={`transition-all duration-700 z-10 ${active ? 'scale-150 rotate-6 text-white' : 'group-hover:text-blue-500 group-hover:scale-110'}`}>{icon}</div> 
      <span className="tracking-tighter uppercase text-[11px] font-black z-10 relative">{label}</span>
      {active && <motion.div layoutId="sidebar-glow" className="absolute inset-0 bg-gradient-to-r from-blue-400/20 to-transparent pointer-events-none" />}
    </button>
  )
}

function MobileNavBtn({ icon, active = false, onClick, label }: any) {
  return (
    <button onClick={onClick} className={`flex flex-col items-center gap-3 transition-all duration-1000 ${active ? 'text-blue-400 scale-125 drop-shadow-[0_0_20px_rgba(59,130,246,0.6)]' : 'text-slate-800 opacity-40 hover:opacity-100'}`}>
      <div className="h-10 flex items-center justify-center">{icon}</div>
      <span className="text-[9px] font-black uppercase tracking-[0.4em] h-3 flex items-center">{label}</span>
    </button>
  )
}
