"use client";

import { useState } from 'react';
import { Languages, Piano, Ruler, Music, Layers, Clock, ChevronsLeft, ChevronsRight, Menu } from 'lucide-react';
import type { Lang } from '@/lib/music';
import classNames from 'classnames';

type SectionId = 'basics' | 'intervals' | 'scales' | 'chords' | 'rhythm';

interface SidebarProps {
  lang: Lang;
  onLangToggle: () => void;
  labels: Record<string, string>;
  onNavigate: (id: SectionId) => void;
}

export default function Sidebar({ lang, onLangToggle, labels, onNavigate }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  const toggle = () => setCollapsed((v: boolean) => !v);

  const NavButton = ({ id, icon: Icon, label }: { id: SectionId; icon: typeof Piano; label: string }) => (
    <button
      onClick={() => onNavigate(id)}
      className="nav-item w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-800 hover:text-white transition group"
    >
      <Icon className="w-5 h-5 flex-shrink-0" />
      {!collapsed && <span className="nav-text">{label}</span>}
    </button>
  );

  return (
    <aside
      className={classNames(
        'bg-slate-900 text-slate-300 flex flex-col w-full h-auto md:h-full shadow-xl z-30 flex-shrink-0 transition-all duration-300 relative border-b md:border-b-0 md:border-r border-slate-800 md:pb-40',
        collapsed ? 'md:w-20' : 'md:w-64'
      )}
    >
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800 shrink-0 overflow-hidden">
        <div className="flex items-center gap-3 sidebar-header">
          <span className="text-2xl flex-shrink-0">🎹</span>
          <span className={classNames("font-bold text-lg tracking-tight text-white logo-text whitespace-nowrap", { 'md:hidden': collapsed })}>{labels.app_title}</span>
        </div>
        <button onClick={toggle} className="md:hidden text-slate-400 hover:text-white p-2">
          <Menu className="w-6 h-6" />
        </button>
      </div>

      <nav className={classNames("flex-1 overflow-y-auto py-4 space-y-1", { 'hidden md:block': collapsed })}>
        <NavButton id="basics" icon={Piano} label={labels.nav_basics} />
        <NavButton id="intervals" icon={Ruler} label={labels.nav_intervals} />
        <NavButton id="scales" icon={Music} label={labels.nav_scales} />
        <NavButton id="chords" icon={Layers} label={labels.nav_chords} />
        <NavButton id="rhythm" icon={Clock} label={labels.nav_rhythm} />
      </nav>

      <div className={classNames("p-4 border-t border-slate-800 space-y-2 shrink-0", { 'hidden md:block': collapsed })}>
        <button
          onClick={onLangToggle}
          className="nav-item w-full flex items-center gap-3 px-2 py-2 text-sm hover:bg-slate-800 rounded transition text-blue-400"
        >
          <Languages className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span className="nav-text font-medium">{lang === 'zh' ? 'English' : '中文'}</span>}
        </button>
        <button
          onClick={toggle}
          className="nav-item w-full flex items-center gap-3 px-2 py-2 text-sm hover:bg-slate-800 rounded transition text-slate-400"
        >
          {collapsed ? <ChevronsRight className="w-5 h-5" /> : <ChevronsLeft className="w-5 h-5" />}
          {!collapsed && <span className="nav-text">{collapsed ? labels.expand_menu : labels.collapse_menu}</span>}
        </button>
      </div>
    </aside>
  );
}
