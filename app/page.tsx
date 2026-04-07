"use client"

import { useState } from 'react'
import { AppMode } from '@/lib/types'
import { Calculator, GraduationCap, Menu, X, BrainCircuit, FileText, Book, ChevronRight } from 'lucide-react'
import MathSolver from '@/components/math-solver'
import PracticeMode from '@/components/practice-mode'
import TestGenerator from '@/components/test-generator'
import FormulaSystematizer from '@/components/formula-systematizer'

export default function Home() {
  const [mode, setMode] = useState<AppMode>(AppMode.SOLVER)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const NavButton = ({ targetMode, icon: Icon, label }: { targetMode: AppMode; icon: React.ElementType; label: string }) => {
    const isActive = mode === targetMode
    return (
      <button
        onClick={() => {
          setMode(targetMode)
          setMobileMenuOpen(false)
        }}
        className={`group flex items-center justify-between px-4 py-3 rounded-xl transition-all w-full font-medium relative overflow-hidden ${
          isActive
            ? 'bg-primary text-primary-foreground shadow-md'
            : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground'
        }`}
      >
        <div className="flex items-center gap-3 z-10">
          <Icon className={`w-5 h-5 transition-colors ${isActive ? '' : 'opacity-70 group-hover:opacity-100'}`} />
          <span>{label}</span>
        </div>
        {isActive && <ChevronRight className="w-4 h-4 opacity-70 animate-pulse" />}
      </button>
    )
  }

  return (
    <div className="h-screen w-full bg-background flex flex-col md:flex-row overflow-hidden font-sans">
      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex flex-col w-72 bg-sidebar p-6 shadow-2xl z-20 border-r border-sidebar-border">
        <div className="flex items-center gap-3 mb-10 pl-2">
          <div className="p-2.5 bg-primary rounded-xl shadow-lg ring-1 ring-white/10">
            <BrainCircuit className="w-7 h-7 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-sidebar-foreground leading-tight">Toán THPT</h1>
            <p className="text-xs text-sidebar-foreground/60 font-medium">Trợ lý AI Thông Minh</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto pr-2">
          <div className="px-4 mb-3 text-xs font-bold text-sidebar-foreground/50 uppercase tracking-wider">Học Tập</div>
          <div className="flex flex-col gap-1">
            <NavButton targetMode={AppMode.SOLVER} icon={Calculator} label="Giải Toán AI" />
            <NavButton targetMode={AppMode.PRACTICE} icon={GraduationCap} label="Luyện Tập" />
            <NavButton targetMode={AppMode.FORMULAS} icon={Book} label="Tổng Hợp Công Thức" />
          </div>

          <div className="px-4 mt-8 mb-3 text-xs font-bold text-sidebar-foreground/50 uppercase tracking-wider">Giáo Viên</div>
          <div className="flex flex-col gap-1">
            <NavButton targetMode={AppMode.TEST_GENERATOR} icon={FileText} label="Tạo Đề Kiểm Tra" />
          </div>
        </nav>

        <div className="mt-auto pt-6 border-t border-sidebar-border text-sidebar-foreground/50 text-xs flex flex-col items-center text-center">
          <p className="font-medium">Toán THPT AI</p>
          <p className="mt-1 flex items-center gap-1">
            Powered by <span className="text-primary font-semibold">Gemini 2.5 Flash</span>
          </p>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden bg-sidebar p-4 flex items-center justify-between shadow-md z-30 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary rounded-lg shadow-lg">
            <BrainCircuit className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight leading-none text-sidebar-foreground">Toán THPT</h1>
            <p className="text-[10px] text-sidebar-foreground/60">Trợ lý AI Thông Minh</p>
          </div>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent rounded-lg transition-colors"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-[73px] left-0 w-full h-[calc(100vh-73px)] bg-sidebar/95 backdrop-blur-sm z-20 p-4 animate-in fade-in slide-in-from-top-2 duration-200 overflow-y-auto">
          <nav className="flex flex-col gap-2">
            <div className="px-4 mb-2 text-xs font-bold text-sidebar-foreground/50 uppercase tracking-wider">Menu</div>
            <NavButton targetMode={AppMode.SOLVER} icon={Calculator} label="Giải Toán AI" />
            <NavButton targetMode={AppMode.PRACTICE} icon={GraduationCap} label="Luyện Tập" />
            <NavButton targetMode={AppMode.FORMULAS} icon={Book} label="Tổng Hợp Công Thức" />
            <NavButton targetMode={AppMode.TEST_GENERATOR} icon={FileText} label="Tạo Đề Kiểm Tra" />
          </nav>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 relative h-full overflow-hidden bg-background md:p-6">
        <div className="h-full w-full max-w-7xl mx-auto flex flex-col">
          <div className="flex-1 bg-card md:rounded-2xl shadow-sm border border-border overflow-hidden relative">
            {mode === AppMode.SOLVER && <MathSolver />}
            {mode === AppMode.PRACTICE && <PracticeMode />}
            {mode === AppMode.TEST_GENERATOR && <TestGenerator />}
            {mode === AppMode.FORMULAS && <FormulaSystematizer />}

          </div>
        </div>
      </main>
    </div>
  )
}
