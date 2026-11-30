import { useMemo, useState } from 'react';
import { ArrowUpRight, ExternalLink, Search, X } from 'lucide-react';
import { OFFICIAL_SITE_URL } from '../data';
import { groupProductsByAxis } from '../data/taxonomy';
import type { AxisKey, Product } from '../types/product';

interface ProtoMinimalProps {
  products: Product[];
  onSelectProduct: (p: Product) => void;
}

type CategoryScope = 'ALL' | '移动电源' | '充电器' | '数据线&配件' | '高速风扇' | '限定';
type ClassifyMode = AxisKey | 'radar';
type QuadrantPreset = 'all' | 'pocket-fast' | 'travel-gold' | 'desktop-beast' | 'light-daily';
type LaunchYearFilter = 'ALL' | '2026年' | '2025年' | '2024年' | '2023年及更早';

const CATEGORY_OPTIONS: { id: CategoryScope; label: string }[] = [
  { id: 'ALL', label: '全部' },
  { id: '移动电源', label: '充电宝' },
  { id: '充电器', label: '充电头' },
  { id: '数据线&配件', label: '线材与配件' },
  { id: '高速风扇', label: '风扇' },
  { id: '限定', label: '限定版' },
];

const LAUNCH_YEAR_OPTIONS: { id: LaunchYearFilter; label: string }[] = [
  { id: 'ALL', label: '全部时间' },
  { id: '2026年', label: '2026' },
  { id: '2025年', label: '2025' },
  { id: '2024年', label: '2024' },
  { id: '2023年及更早', label: '2023及更早' },
];

const CLASSIFY_MODES: { id: ClassifyMode; label: string }[] = [
  { id: 'baseCategory', label: '按品类' },
  { id: 'powerTier', label: '按功率' },
  { id: 'capacityTier', label: '按容量' },
  { id: 'priceTier', label: '按价格' },
  { id: 'launchYear', label: '按上市时间' },
  { id: 'formFactor', label: '按形态' },
  { id: 'portType', label: '按接口' },
  { id: 'numberFamily', label: '按编号' },
  { id: 'protocols', label: '按协议' },
  { id: 'scenarios', label: '按场景' },
  { id: 'radar', label: '功率×容量雷达图' },
];

const QUADRANT_PRESETS: { id: QuadrantPreset; label: string; hint: string }[] = [
  { id: 'all', label: '全景', hint: '全部含供电参数型号' },
  { id: 'pocket-fast', label: '掌心高功', hint: '≤15000mAh 且 ≥55W' },
  { id: 'travel-gold', label: '差旅登机黄金比', hint: '≥15000mAh · ≥65W · 可登机' },
  { id: 'desktop-beast', label: '桌面与旗舰高功', hint: '≥140W / 桌面站 / 储能' },
  { id: 'light-daily', label: '轻量日常', hint: '≤67W · 轻便随行' },
];

function formatMinimalSpec(p: Product): string {
  const parts: string[] = [];
  if (p.maxPowerW > 0) parts.push(`${p.maxPowerW}W`);
  if (p.capacityMah > 0) {
    parts.push(p.slug === 'ps600n' ? '512Wh' : `${p.capacityMah}mAh`);
  }
  if (p.baseCategory === '数据线&配件') {
    parts.push(p.portType);
  } else {
    parts.push(p.formFactor);
  }
  return parts.join(' · ');
}

export function ProtoMinimal({ products, onSelectProduct }: ProtoMinimalProps) {
  const [catScope, setCatScope] = useState<CategoryScope>('ALL');
  const [launchYearFilter, setLaunchYearFilter] = useState<LaunchYearFilter>('ALL');
  const [classifyMode, setClassifyMode] = useState<ClassifyMode>('baseCategory');
  const [subGroup, setSubGroup] = useState<string>('ALL');
  const [quadrant, setQuadrant] = useState<QuadrantPreset>('all');
  const [search, setSearch] = useState('');
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const catCounts = useMemo(() => {
    const map: Record<CategoryScope, number> = {
      ALL: products.length,
      '移动电源': 0,
      '充电器': 0,
      '数据线&配件': 0,
      '高速风扇': 0,
      '限定': 0,
    };
    for (const p of products) {
      if (p.baseCategory in map) map[p.baseCategory as CategoryScope] += 1;
      if (p.mainCategory === '限定产品' || p.edition !== '标准版') map['限定'] += 1;
    }
    return map;
  }, [products]);

  const scoped = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (catScope === '限定') {
        if (p.mainCategory !== '限定产品' && p.edition === '标准版') return false;
      } else if (catScope !== 'ALL') {
        if (p.baseCategory !== catScope) return false;
      }
      if (launchYearFilter !== 'ALL' && p.launchYear !== launchYearFilter) {
        return false;
      }
      if (q) {
        const hay = `${p.name} ${p.slug} ${p.series} ${p.formFactor} ${p.portType} ${p.launchDate} ${p.protocols.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, catScope, launchYearFilter, search]);

  const radarFiltered = useMemo(() => {
    if (classifyMode !== 'radar') return scoped;
    return scoped.filter((p) => {
      if (quadrant === 'all') return true;
      if (quadrant === 'pocket-fast') {
        return p.maxPowerW >= 55 && p.capacityMah > 0 && p.capacityMah <= 15000;
      }
      if (quadrant === 'travel-gold') {
        return p.capacityMah >= 15000 && p.capacityWh <= 100 && p.maxPowerW >= 65;
      }
      if (quadrant === 'desktop-beast') {
        return p.maxPowerW >= 140 || p.formFactor === '桌面充电基站' || p.slug === 'ps600n';
      }
      if (quadrant === 'light-daily') {
        return p.maxPowerW > 0 && p.maxPowerW <= 67 && p.capacityMah <= 10000;
      }
      return true;
    });
  }, [scoped, classifyMode, quadrant]);

  const effectiveAxis: AxisKey = classifyMode === 'radar' ? 'baseCategory' : classifyMode;
  const groups = useMemo(
    () => groupProductsByAxis(radarFiltered, effectiveAxis),
    [radarFiltered, effectiveAxis]
  );

  const visibleGroups = useMemo(() => {
    if (classifyMode === 'radar' || subGroup === 'ALL') return groups;
    return groups.filter((g) => g.key === subGroup);
  }, [groups, subGroup, classifyMode]);

  const scatterNodes = useMemo(() => {
    return scoped
      .filter((p) => p.maxPowerW > 0 && (p.baseCategory === '移动电源' || p.baseCategory === '充电器'))
      .map((p) => {
        const capNorm =
          p.slug === 'ps600n'
            ? 1.0
            : p.capacityMah === 0
              ? 0.04
              : 0.14 + (Math.min(p.capacityMah, 40000) / 40000) * 0.78;
        const w = Math.min(p.maxPowerW, 320);
        const yNorm = Math.pow(w / 320, 0.58);
        return {
          product: p,
          x: 56 + capNorm * 660,
          y: 266 - yNorm * 226,
        };
      });
  }, [scoped]);

  const hoveredProduct = useMemo(
    () => scatterNodes.find((n) => n.product.slug === hoveredSlug)?.product || null,
    [scatterNodes, hoveredSlug]
  );

  const handleCatChange = (next: CategoryScope) => {
    setCatScope(next);
    setSubGroup('ALL');
    setQuadrant('all');
    if (classifyMode === 'radar') {
      if (next === '数据线&配件') setClassifyMode('portType');
      else if (next === '高速风扇') setClassifyMode('formFactor');
      return;
    }
    if (classifyMode === 'baseCategory' && next !== 'ALL') {
      if (next === '移动电源') setClassifyMode('capacityTier');
      else if (next === '充电器') setClassifyMode('powerTier');
      else if (next === '数据线&配件') setClassifyMode('portType');
      else if (next === '高速风扇') setClassifyMode('formFactor');
    } else if (next === 'ALL') {
      setClassifyMode('baseCategory');
    }
  };

  const handleClassifyChange = (mode: ClassifyMode) => {
    setClassifyMode(mode);
    setSubGroup('ALL');
    if (mode === 'radar') {
      setQuadrant('all');
      if (catScope === '数据线&配件' || catScope === '高速风扇') {
        setCatScope('ALL');
      }
    }
  };

  return (
    <div className="mn-page">
      <div className="mn-container">
        {/* Single Minimal Top Header */}
        <header className="mn-header">
          <div className="mn-title-row">
            <span className="mn-brand-mark">CUKTECH</span>
            <h1>酷态科产品图鉴</h1>
            <span className="mn-total num">{radarFiltered.length} 款</span>
          </div>

          <div className="mn-header-right">
            <div className="mn-search">
              <Search size={15} />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜索型号、功率或接口"
                aria-label="搜索产品"
              />
              {search && (
                <button type="button" onClick={() => setSearch('')} aria-label="清空搜索">
                  <X size={14} />
                </button>
              )}
            </div>

            <a
              href={OFFICIAL_SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mn-site-link"
            >
              <span>官网</span>
              <ExternalLink size={12} />
            </a>
          </div>
        </header>

        {/* Tier 1: Category + Launch Time Filter */}
        <div className="mn-top-filters">
          <nav className="mn-cat-bar" aria-label="产品大类">
            {CATEGORY_OPTIONS.map((c) => {
              const active = catScope === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`mn-cat-btn ${active ? 'active' : ''}`}
                  onClick={() => handleCatChange(c.id)}
                >
                  <span>{c.label}</span>
                  <span className="mn-cat-num num">{catCounts[c.id]}</span>
                </button>
              );
            })}
          </nav>

          <div className="mn-year-bar" role="group" aria-label="按上市时间筛选">
            <span className="mn-year-label">上市时间</span>
            {LAUNCH_YEAR_OPTIONS.map((yr) => (
              <button
                key={yr.id}
                type="button"
                className={`mn-year-btn ${launchYearFilter === yr.id ? 'active' : ''}`}
                onClick={() => {
                  setLaunchYearFilter(yr.id);
                  setSubGroup('ALL');
                }}
              >
                {yr.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tier 2: Quiet Classification Switcher */}
        <div className="mn-axis-bar" role="tablist" aria-label="分类方式">
          <span className="mn-axis-label">分类方式</span>
          <div className="mn-axis-list">
            {CLASSIFY_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={classifyMode === m.id}
                className={`mn-axis-btn ${classifyMode === m.id ? 'active' : ''}`}
                onClick={() => handleClassifyChange(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tier 3: Sub-group filter chips */}
        {classifyMode !== 'radar' && groups.length > 1 && (
          <div className="mn-sub-bar">
            <button
              type="button"
              className={`mn-sub-pill ${subGroup === 'ALL' ? 'active' : ''}`}
              onClick={() => setSubGroup('ALL')}
            >
              全部
            </button>
            {groups.map((g) => (
              <button
                key={g.key}
                type="button"
                className={`mn-sub-pill ${subGroup === g.key ? 'active' : ''}`}
                onClick={() => setSubGroup(subGroup === g.key ? 'ALL' : g.key)}
              >
                {g.label} <span className="num">{g.items.length}</span>
              </button>
            ))}
          </div>
        )}

        {/* Power x Capacity Interactive Radar */}
        {classifyMode === 'radar' && (
          <section className="mn-radar-card" aria-label="功率容量雷达图">
            <div className="mn-radar-head">
              <div className="mn-quad-pills">
                {QUADRANT_PRESETS.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    className={`mn-quad-pill ${quadrant === q.id ? 'active' : ''}`}
                    onClick={() => setQuadrant(q.id)}
                    title={q.hint}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
              <span className="mn-radar-hint">
                {QUADRANT_PRESETS.find((q) => q.id === quadrant)?.hint}
              </span>
            </div>

            <svg viewBox="0 0 760 300" className="mn-svg" role="img" aria-label="功率与容量二维雷达分布图">
              <line x1="56" y1="266" x2="736" y2="266" stroke="#E5E7EB" strokeWidth="1" />
              <line x1="56" y1="20" x2="56" y2="266" stroke="#E5E7EB" strokeWidth="1" />
              {[65, 140, 210, 300].map((w) => {
                const y = 266 - Math.pow(Math.min(w, 320) / 320, 0.58) * 226;
                return (
                  <g key={w}>
                    <line x1="56" y1={y} x2="736" y2={y} stroke="#F1F5F9" strokeDasharray="3 3" />
                    <text x="46" y={y + 4} textAnchor="end" fill="#9CA3AF" fontSize="11">
                      {w}W
                    </text>
                  </g>
                );
              })}
              {[
                { label: '充电头', x: 82 },
                { label: '10000mAh', x: 277 },
                { label: '20000mAh', x: 405 },
                { label: '30000mAh+', x: 534 },
                { label: '512Wh', x: 716 },
              ].map((tk) => (
                <text key={tk.label} x={tk.x} y="286" textAnchor="middle" fill="#9CA3AF" fontSize="11">
                  {tk.label}
                </text>
              ))}
              {scatterNodes.map(({ product: p, x, y }) => {
                const inSet = radarFiltered.some((rf) => rf.slug === p.slug);
                const isHover = hoveredSlug === p.slug;
                const fill =
                  p.baseCategory === '移动电源'
                    ? '#0052FF'
                    : p.edition !== '标准版'
                      ? '#D97706'
                      : '#475569';
                return (
                  <circle
                    key={p.slug}
                    cx={x}
                    cy={y}
                    r={isHover ? 8 : inSet ? 5.5 : 3.5}
                    fill={fill}
                    fillOpacity={isHover ? 1 : inSet ? 0.85 : 0.16}
                    stroke="#FFFFFF"
                    strokeWidth={1.5}
                    style={{ cursor: 'pointer', transition: 'all 130ms ease' }}
                    onMouseEnter={() => setHoveredSlug(p.slug)}
                    onMouseLeave={() => setHoveredSlug(null)}
                    onClick={() => onSelectProduct(p)}
                  />
                );
              })}
            </svg>

            <div className="mn-radar-foot">
              <div className="mn-radar-legend">
                <span>
                  <i style={{ background: '#0052FF' }} /> 移动电源
                </span>
                <span>
                  <i style={{ background: '#475569' }} /> 充电器
                </span>
              </div>
              <span className="mn-scatter-readout num">
                {hoveredProduct
                  ? `${hoveredProduct.name} · ${hoveredProduct.maxPowerW}W · ${
                      hoveredProduct.capacityMah > 0
                        ? hoveredProduct.slug === 'ps600n'
                          ? '512Wh'
                          : `${hoveredProduct.capacityMah}mAh`
                        : '无内置电池'
                    }${hoveredProduct.refPrice !== null ? ` · ¥${hoveredProduct.refPrice}` : ''}`
                  : '悬停圆点查看参数，点击打开详情'}
              </span>
            </div>
          </section>
        )}

        {/* Product Sections with Generous Whitespace */}
        <main className="mn-main">
          {visibleGroups.length === 0 ? (
            <div className="mn-empty">暂无匹配型号</div>
          ) : (
            visibleGroups.map((g) => (
              <section key={g.key} className="mn-section">
                <header className="mn-section-head">
                  <h2>{g.label}</h2>
                  <span className="mn-section-num num">{g.items.length}</span>
                </header>

                <div className="mn-grid">
                  {g.items.map((p) => (
                    <article key={`${g.key}-${p.slug}`} className="mn-card">
                      <button
                        type="button"
                        className="mn-card-img"
                        onClick={() => onSelectProduct(p)}
                        aria-label={`查看 ${p.name} 规格`}
                      >
                        <img src={p.img} alt={p.name} loading="lazy" />
                      </button>

                      <div className="mn-card-body">
                        <div className="mn-card-name-row">
                          <h3 className="mn-card-title">
                            <button type="button" onClick={() => onSelectProduct(p)}>
                              {p.name}
                            </button>
                          </h3>
                          {p.refPrice !== null && (
                            <span className="mn-card-price num">¥{p.refPrice}</span>
                          )}
                        </div>
                        <p className="mn-card-spec num">
                          {formatMinimalSpec(p)}
                          {p.launchDate ? ` · ${p.launchDate}` : ''}
                        </p>
                      </div>

                      <div className="mn-card-foot">
                        <button
                          type="button"
                          className="mn-link-spec"
                          onClick={() => onSelectProduct(p)}
                        >
                          参数
                        </button>
                        <a
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mn-link-official"
                        >
                          <span>官网</span>
                          <ArrowUpRight size={13} />
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))
          )}
        </main>
      </div>
    </div>
  );
}
