import { ExternalLink, Layers, Compass, LayoutGrid, Sparkles } from 'lucide-react';
import { OFFICIAL_SITE_URL } from '../data';

export type PrototypeId = 'minimal' | 'radar' | 'editorial' | 'workbench';

interface PrototypeSwitcherProps {
  active: PrototypeId;
  onChange: (id: PrototypeId) => void;
  totalCount: number;
}

const PROTOTYPES: { id: PrototypeId; name: string; icon: typeof Layers }[] = [
  { id: 'minimal', name: '极简留白版', icon: Sparkles },
  { id: 'radar', name: 'C · 雷达分栏版', icon: Compass },
  { id: 'editorial', name: 'B · 设计年鉴', icon: LayoutGrid },
  { id: 'workbench', name: 'A · 参数实验台', icon: Layers },
];

export function PrototypeSwitcher({ active, onChange, totalCount }: PrototypeSwitcherProps) {
  const isDark = active === 'workbench';

  return (
    <header className={`proto-topbar ${isDark ? 'topbar-dark' : 'topbar-light'}`}>
      <div className="proto-topbar-inner">
        <div className="proto-brand">
          <span className="proto-logo-mark">CUKTECH</span>
          <span className="proto-brand-title">全系图鉴 · {totalCount}</span>
        </div>

        <nav className="proto-tabs" aria-label="原型切换">
          {PROTOTYPES.map((p) => {
            const Icon = p.icon;
            const isActive = p.id === active;
            return (
              <button
                key={p.id}
                type="button"
                className={`proto-tab slim ${isActive ? 'active' : ''}`}
                onClick={() => onChange(p.id)}
                aria-pressed={isActive}
              >
                <Icon size={14} />
                <span>{p.name}</span>
              </button>
            );
          })}
        </nav>

        <a
          href={OFFICIAL_SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="proto-official-link"
        >
          <span>官网</span>
          <ExternalLink size={12} />
        </a>
      </div>
    </header>
  );
}
