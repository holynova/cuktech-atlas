import { useMemo, useState } from 'react';
import {
  ExternalLink,
  Zap,
  BatteryCharging,
  Cpu,
  Layers,
  Tag,
  ArrowUpRight,
  RotateCcw,
  Plug,
  Cable,
  Fan,
  Sparkles,
  LayoutGrid,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { CLASSIFICATION_AXES, groupProductsByAxis } from '../data/taxonomy';
import type { AxisKey, Product } from '../types/product';

interface ProtoRadarProps {
  products: Product[];
  onSelectProduct: (p: Product) => void;
}

type CategoryScope = 'ALL' | '移动电源' | '充电器' | '数据线&配件' | '高速风扇' | '限定专题';
type DockMode = 'category-axes' | 'quadrant' | 'scenarios' | 'protocols' | 'family';
type DisplayLayout = 'by-category' | 'by-axis' | 'flat';
type QuadrantPreset = 'all' | 'pocket-fast' | 'travel-gold' | 'desktop-beast' | 'light-daily';

const CATEGORY_TABS: {
  id: CategoryScope;
  label: string;
  shortDesc: string;
  icon: typeof LayoutGrid;
}[] = [
  { id: 'ALL', label: '全部品类', shortDesc: '按四大硬件分类分区展示', icon: LayoutGrid },
  { id: '移动电源', label: '充电宝 · 移动电源', shortDesc: '电能棒 / 电能柱 / 磁吸 / 户外电源', icon: BatteryCharging },
  { id: '充电器', label: '充电头 · 充电器', shortDesc: 'GaN充电头 / 桌面基站 / 车充 / 二合一', icon: Plug },
  { id: '数据线&配件', label: '线材 & 配件', shortDesc: '240W线 / 智转线 / 数显线 / 电池灯具', icon: Cable },
  { id: '高速风扇', label: '高速风扇', shortDesc: '手持 / 桌面 / Power-Pin 模块风扇', icon: Fan },
  { id: '限定专题', label: '三体 · 新年限定', shortDesc: '太空联名与 2024–2026 新年限定版', icon: Sparkles },
];

const DOCK_MODES: { id: DockMode; label: string; desc: string; icon: typeof Zap }[] = [
  { id: 'category-axes', label: '品类指标快切', desc: '按当前大类专属指标瞬间细分', icon: SlidersHorizontal },
  { id: 'quadrant', label: '功率 × 容量雷达图', desc: '二维物理参数散点象限选型', icon: Zap },
  { id: 'scenarios', label: '按使用场景直达', desc: '办公 / 登机 / 车载 / 苹果 / 小米', icon: Tag },
  { id: 'protocols', label: '协议与黑科技交集', desc: '澎湃秒充 / PD3.1 / 万象屏 / 自带线', icon: Cpu },
  { id: 'family', label: '编号家族谱系', desc: '6号 → 30号 & CP家族演进', icon: Layers },
];

// Tailored sub-axes for each category so switching classification is effortless
const CATEGORY_RECOMMENDED_AXES: Record<CategoryScope, AxisKey[]> = {
  ALL: ['baseCategory', 'powerTier', 'series', 'numberFamily', 'formFactor', 'portType', 'capacityTier', 'boarding', 'edition'],
  '移动电源': ['capacityTier', 'powerTier', 'boarding', 'formFactor', 'portType', 'numberFamily', 'series', 'features'],
  '充电器': ['powerTier', 'formFactor', 'portType', 'numberFamily', 'series', 'features', 'protocols'],
  '数据线&配件': ['portType', 'powerTier', 'formFactor', 'series', 'features', 'numberFamily'],
  '高速风扇': ['formFactor', 'portType', 'series', 'features'],
  '限定专题': ['baseCategory', 'edition', 'powerTier', 'series', 'numberFamily'],
};

const CATEGORY_ORDER = ['移动电源', '充电器', '数据线&配件', '高速风扇'] as const;

const CATEGORY_SECTION_META: Record<string, { title: string; subtitle: string }> = {
  '移动电源': {
    title: '移动电源 · 充电宝',
    subtitle: '涵盖 6号至30号数字旗舰电能棒/柱/仓、CP自带线与磁吸系列及 512Wh 户外储能',
  },
  '充电器': {
    title: '充电器 · 充电头 / 桌面站 / 车充',
    subtitle: '涵盖超薄 GaN 卡片、多口高功率氮化镓充电头、桌面万象屏电能基站、充宝二合一与伸缩线车充',
  },
  '数据线&配件': {
    title: '数据线 & 配件',
    subtitle: '涵盖 240W 磁吸/硅胶/编织快充线、ADC 智转一拖二线、OLED 数显线、MFi 转接、随身灯与电池',
  },
  '高速风扇': {
    title: '高速风扇',
    subtitle: '涵盖 CP 户外手持风扇、桌面模块风扇与 Power-Pin 磁吸快拆拓展套装',
  },
};

function getCableLengthLabel(name: string): string {
  if (name.includes('1.5m')) return '1.5m';
  if (name.includes('1m')) return '1m';
  if (name.includes('0.5m')) return '0.5m';
  if (name.includes('15cm')) return '15cm短线';
  return '';
}

export function ProtoRadar({ products, onSelectProduct }: ProtoRadarProps) {
  const [catScope, setCatScope] = useState<CategoryScope>('ALL');
  const [dockMode, setDockMode] = useState<DockMode>('category-axes');
  const [displayLayout, setDisplayLayout] = useState<DisplayLayout>('by-category');
  const [search, setSearch] = useState('');

  // Per-mode sub-states
  const [activeAxis, setActiveAxis] = useState<AxisKey>('powerTier');
  const [selectedAxisGroup, setSelectedAxisGroup] = useState<string>('ALL');
  const [cableQuickTag, setCableQuickTag] = useState<string>('ALL');

  const [quadrant, setQuadrant] = useState<QuadrantPreset>('all');
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [selectedScenario, setSelectedScenario] = useState<string>('ALL');
  const [selectedProtos, setSelectedProtos] = useState<string[]>([]);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [selectedFamily, setSelectedFamily] = useState<string>('ALL');

  // Switch category cleanly and auto-pick the most natural axis for that category
  const handleSelectCatScope = (next: CategoryScope) => {
    setCatScope(next);
    setSelectedAxisGroup('ALL');
    setCableQuickTag('ALL');
    if (next === '移动电源') setActiveAxis('capacityTier');
    else if (next === '充电器') setActiveAxis('powerTier');
    else if (next === '数据线&配件') setActiveAxis('portType');
    else if (next === '高速风扇') setActiveAxis('formFactor');
    else if (next === '限定专题') setActiveAxis('edition');
    else setActiveAxis('powerTier');
  };

  // Counts per top category tab
  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryScope, number> = {
      ALL: products.length,
      '移动电源': 0,
      '充电器': 0,
      '数据线&配件': 0,
      '高速风扇': 0,
      '限定专题': 0,
    };
    for (const p of products) {
      if (p.baseCategory in counts) {
        counts[p.baseCategory as CategoryScope] += 1;
      }
      if (p.mainCategory === '限定产品' || p.edition !== '标准版') {
        counts['限定专题'] += 1;
      }
    }
    return counts;
  }, [products]);

  // Step 1: filter by top category scope + search
  const scopedProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (catScope === '限定专题') {
        if (p.mainCategory !== '限定产品' && p.edition === '标准版') return false;
      } else if (catScope !== 'ALL') {
        if (p.baseCategory !== catScope) return false;
      }
      if (q) {
        const hay = `${p.name} ${p.slug} ${p.tagline} ${p.series} ${p.formFactor} ${p.portType} ${p.protocols.join(' ')} ${p.features.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, catScope, search]);

  // Sub-groups for current dock mode inside scopedProducts
  const recommendedAxisDefs = useMemo(
    () =>
      CATEGORY_RECOMMENDED_AXES[catScope]
        .map((k) => CLASSIFICATION_AXES.find((a) => a.key === k)!)
        .filter(Boolean),
    [catScope]
  );

  const axisGroups = useMemo(
    () => groupProductsByAxis(scopedProducts, activeAxis),
    [scopedProducts, activeAxis]
  );
  const scenarioGroups = useMemo(
    () => groupProductsByAxis(scopedProducts, 'scenarios'),
    [scopedProducts]
  );
  const familyGroups = useMemo(
    () => groupProductsByAxis(scopedProducts, 'numberFamily'),
    [scopedProducts]
  );
  const protocolOptions = useMemo(
    () => groupProductsByAxis(scopedProducts, 'protocols'),
    [scopedProducts]
  );
  const featureOptions = useMemo(
    () => groupProductsByAxis(scopedProducts, 'features'),
    [scopedProducts]
  );

  // Scatter radar nodes (respects catScope!)
  const radarNodes = useMemo(() => {
    return scopedProducts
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
        const x = 60 + capNorm * 680;
        const y = 300 - yNorm * 255;
        return { product: p, x, y };
      });
  }, [scopedProducts]);

  const hoveredNode = useMemo(
    () => radarNodes.find((n) => n.product.slug === hoveredSlug)?.product || null,
    [radarNodes, hoveredSlug]
  );

  // Step 2: apply dockMode filters
  const displayProducts = useMemo(() => {
    let list = scopedProducts;

    // Cable quick sub-filter if active
    if (catScope === '数据线&配件' && cableQuickTag !== 'ALL') {
      list = list.filter((p) => {
        if (cableQuickTag === 'smart') return p.name.includes('智转') || p.name.includes('一拖二') || p.name.includes('数显');
        if (cableQuickTag === '240w') return p.maxPowerW === 240;
        if (cableQuickTag === 'magsafe') return p.name.includes('磁吸');
        if (cableQuickTag === 'apple') return p.portType === 'C to Lightning / MFi' || p.name.includes('苹果');
        if (cableQuickTag === 'battery-light') return p.name.includes('电池') || p.name.includes('灯');
        return true;
      });
    }

    if (dockMode === 'category-axes') {
      if (selectedAxisGroup === 'ALL') return list;
      return list.filter((p) => {
        const val = p[activeAxis];
        return Array.isArray(val) ? val.includes(selectedAxisGroup) : val === selectedAxisGroup;
      });
    }

    if (dockMode === 'quadrant') {
      return list.filter((p) => {
        if (quadrant === 'all') return true;
        if (quadrant === 'pocket-fast') return p.maxPowerW >= 55 && p.capacityMah > 0 && p.capacityMah <= 15000;
        if (quadrant === 'travel-gold') return p.capacityMah >= 15000 && p.capacityWh <= 100 && p.maxPowerW >= 65;
        if (quadrant === 'desktop-beast') return p.maxPowerW >= 140 || p.formFactor === '桌面充电基站' || p.slug === 'ps600n';
        if (quadrant === 'light-daily') return p.maxPowerW > 0 && p.maxPowerW <= 67 && p.capacityMah <= 10000;
        return true;
      });
    }

    if (dockMode === 'scenarios') {
      if (selectedScenario === 'ALL') return list;
      return list.filter((p) => p.scenarios.includes(selectedScenario));
    }

    if (dockMode === 'protocols') {
      return list.filter((p) => {
        for (const pr of selectedProtos) {
          if (!p.protocols.includes(pr)) return false;
        }
        for (const ft of selectedFeatures) {
          if (!p.features.includes(ft)) return false;
        }
        return true;
      });
    }

    if (dockMode === 'family') {
      if (selectedFamily === 'ALL') return list;
      return list.filter((p) => p.numberFamily === selectedFamily);
    }

    return list;
  }, [
    scopedProducts,
    catScope,
    cableQuickTag,
    dockMode,
    activeAxis,
    selectedAxisGroup,
    quadrant,
    selectedScenario,
    selectedProtos,
    selectedFeatures,
    selectedFamily,
  ]);

  // Step 3: group results cleanly for rendering
  const categorySections = useMemo(() => {
    return CATEGORY_ORDER.map((cat) => ({
      key: cat,
      ...CATEGORY_SECTION_META[cat],
      items: displayProducts
        .filter((p) => p.baseCategory === cat)
        .sort((a, b) => b.maxPowerW - a.maxPowerW || b.capacityMah - a.capacityMah),
    })).filter((sec) => sec.items.length > 0);
  }, [displayProducts]);

  const activeGroupingAxis: AxisKey = useMemo(() => {
    if (dockMode === 'scenarios') return 'scenarios';
    if (dockMode === 'family') return 'numberFamily';
    if (dockMode === 'category-axes') return activeAxis;
    return 'baseCategory';
  }, [dockMode, activeAxis]);

  const axisGroupedSections = useMemo(
    () => groupProductsByAxis(displayProducts, activeGroupingAxis),
    [displayProducts, activeGroupingAxis]
  );

  const toggleArr = (val: string, setter: React.Dispatch<React.SetStateAction<string[]>>) => {
    setter((prev) => (prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]));
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const renderProductCard = (p: Product, sectionKey: string) => {
    const cableLen = p.baseCategory === '数据线&配件' ? getCableLengthLabel(p.name) : '';
    return (
      <article key={`${sectionKey}-${p.slug}`} className="rd-card">
        <div className="rd-card-left" onClick={() => onSelectProduct(p)}>
          <img src={p.img} alt={p.name} loading="lazy" />
        </div>
        <div className="rd-card-right">
          <div className="rd-card-tags">
            <span className="rd-c-cat">{p.formFactor}</span>
            <span className="rd-c-series">{p.series}</span>
            {p.edition !== '标准版' && <span className="rd-c-ed">{p.edition}</span>}
          </div>

          <h3 className="rd-card-name">
            <button type="button" onClick={() => onSelectProduct(p)}>
              {p.name}
            </button>
          </h3>
          <p className="rd-card-desc">{p.tagline || p.officialSubcat}</p>

          <div className="rd-card-metrics">
            {p.maxPowerW > 0 && <span className="m-watt">{p.maxPowerW}W MAX</span>}
            {p.capacityMah > 0 && (
              <span className="m-cap">
                {p.slug === 'ps600n' ? '512Wh' : `${p.capacityMah.toLocaleString()}mAh`}
              </span>
            )}
            {p.baseCategory === '移动电源' && p.capacityWh > 0 && (
              <span className="m-board">
                {p.capacityWh <= 100 ? '可登机' : p.capacityWh <= 160 ? '需报备' : '户外专用'}
              </span>
            )}
            {cableLen && <span className="m-cap">{cableLen}</span>}
            <span className="m-port">{p.portType}</span>
          </div>

          <div className="rd-card-footer">
            <button type="button" className="rd-btn-spec" onClick={() => onSelectProduct(p)}>
              参数与配色
            </button>
            <a
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rd-btn-official"
            >
              <span>官网详情</span>
              <ArrowUpRight size={13} />
            </a>
            {p.buyUrl && (
              <a
                href={p.buyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rd-btn-buy"
                aria-label={`购买 ${p.name}`}
              >
                <ExternalLink size={12} />
              </a>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="rd-shell">
      <section className="rd-dock-wrap">
        {/* Title + Search + Hit Count */}
        <div className="rd-dock-head">
          <div>
            <h1 className="rd-title">酷态科全系选品分类雷达</h1>
            <p className="rd-sub">
              先选产品大类（充电宝 / 充电头 / 线材配件 / 风扇）或直接全库按品类分栏查看，支持多维分类毫秒切换
            </p>
          </div>

          <div className="rd-head-actions">
            <div className="rd-search-box">
              <Search size={15} />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜索型号 / 功率 / 线材 / 协议..."
                aria-label="搜索产品"
              />
            </div>

            <div className="rd-live-count">
              <span>当前命中</span>
              <strong>{displayProducts.length}</strong>
              <span>/ {products.length} 款</span>
            </div>
          </div>
        </div>

        {/* Layer 1: Primary Product Category Tabs (Always separated & prominent) */}
        <div className="rd-cat-rail" role="tablist" aria-label="按产品大类隔离查看">
          {CATEGORY_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = catScope === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`rd-cat-tab ${active ? 'active' : ''}`}
                onClick={() => handleSelectCatScope(tab.id)}
              >
                <div className="rd-cat-tab-top">
                  <Icon size={16} />
                  <strong>{tab.label}</strong>
                  <span className="rd-cat-badge">{categoryCounts[tab.id]}</span>
                </div>
                <small>{tab.shortDesc}</small>
              </button>
            );
          })}
        </div>

        {/* Special fast sub-chips when viewing Cables & Accessories */}
        {catScope === '数据线&配件' && (
          <div className="rd-cable-strip">
            <span className="rd-cable-label">线材与配件速分：</span>
            {[
              { id: 'ALL', label: '全部线材与配件' },
              { id: 'smart', label: 'ADC 智转线 / OLED 数显线' },
              { id: '240w', label: '240W 6A 旗舰快充线' },
              { id: 'magsafe', label: '磁吸收纳线' },
              { id: 'apple', label: '苹果 MFi 线 / 转接头' },
              { id: 'battery-light', label: '碱性电池 / 柔光随身灯' },
            ].map((c) => (
              <button
                key={c.id}
                type="button"
                className={`rd-cable-pill ${cableQuickTag === c.id ? 'active' : ''}`}
                onClick={() => setCableQuickTag(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
        )}

        {/* Layer 2: Perspective Switcher */}
        <div className="rd-dock-tabs" role="tablist" aria-label="分类方式切换">
          {DOCK_MODES.map((m) => {
            const Icon = m.icon;
            const active = dockMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`rd-dock-tab ${active ? 'active' : ''}`}
                onClick={() => setDockMode(m.id)}
              >
                <Icon size={16} />
                <div>
                  <strong>{m.label}</strong>
                  <span>{m.desc}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Dynamic Stage */}
        <div className="rd-stage">
          {dockMode === 'category-axes' && (
            <div className="rd-official-board">
              <div className="rd-axis-mini-bar">
                <span className="rd-axis-prompt">切换分类维度：</span>
                {recommendedAxisDefs.map((ax) => (
                  <button
                    key={ax.key}
                    type="button"
                    className={`rd-mini-ax ${activeAxis === ax.key ? 'active' : ''}`}
                    onClick={() => {
                      setActiveAxis(ax.key);
                      setSelectedAxisGroup('ALL');
                    }}
                  >
                    {ax.label}
                  </button>
                ))}
              </div>

              <div className="rd-pill-board">
                <button
                  type="button"
                  className={`rd-big-pill ${selectedAxisGroup === 'ALL' ? 'active' : ''}`}
                  onClick={() => setSelectedAxisGroup('ALL')}
                >
                  <strong>全部 ({scopedProducts.length})</strong>
                </button>
                {axisGroups.map((g) => (
                  <button
                    key={g.key}
                    type="button"
                    className={`rd-big-pill ${selectedAxisGroup === g.key ? 'active' : ''}`}
                    onClick={() => setSelectedAxisGroup(g.key)}
                  >
                    <strong>{g.label}</strong>
                    <span>{g.items.length} 款</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {dockMode === 'quadrant' && (
            <div className="rd-quadrant-stage">
              <div className="rd-quad-sidebar">
                <h2>功率 × 容量二维象限</h2>
                <p>
                  {catScope === '数据线&配件' || catScope === '高速风扇'
                    ? '当前大类为线材/风扇（无供电储能坐标），可切换至移动电源或充电器查看雷达散点。'
                    : '横轴为电池容量（无电池充电头位于最左侧），纵轴为最大输出功率。'}
                </p>
                <div className="rd-quad-presets">
                  {[
                    { id: 'all', title: '当前品类全景', sub: `${scopedProducts.length} 款产品` },
                    { id: 'pocket-fast', title: '掌心高功小钢炮', sub: '≤15000mAh 且 ≥55W 闪充' },
                    { id: 'travel-gold', title: '差旅百瓦黄金比', sub: '≥15000mAh · ≥65W · 可登机' },
                    { id: 'desktop-beast', title: '桌面电站 / 旗舰高功', sub: '140W–300W+ / 桌面站 / 户外储能' },
                    { id: 'light-daily', title: '轻量日常随行', sub: '≤67W · 小容量/轻便氮化镓' },
                  ].map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      className={`rd-quad-btn ${quadrant === q.id ? 'active' : ''}`}
                      onClick={() => setQuadrant(q.id as QuadrantPreset)}
                    >
                      <strong>{q.title}</strong>
                      <span>{q.sub}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rd-chart-box">
                <svg viewBox="0 0 780 340" className="rd-svg" role="img" aria-label="功率与容量分布图">
                  <line x1="60" y1="300" x2="755" y2="300" stroke="#2B3548" strokeWidth="1" />
                  <line x1="60" y1="25" x2="60" y2="300" stroke="#2B3548" strokeWidth="1" />
                  {[65, 120, 210, 300].map((w) => {
                    const y = 300 - Math.pow(Math.min(w, 320) / 320, 0.58) * 255;
                    return (
                      <g key={w}>
                        <line x1="60" y1={y} x2="755" y2={y} stroke="#1E2634" strokeDasharray="4 4" />
                        <text x="52" y={y + 4} textAnchor="end" fill="#7E8BA3" fontSize="11">
                          {w}W
                        </text>
                      </g>
                    );
                  })}
                  {[
                    { label: '充电头(无电池)', x: 87 },
                    { label: '10000mAh', x: 291 },
                    { label: '20000mAh', x: 423 },
                    { label: '30000mAh+', x: 556 },
                    { label: '512Wh储能', x: 740 },
                  ].map((tk) => (
                    <text key={tk.label} x={tk.x} y="322" textAnchor="middle" fill="#7E8BA3" fontSize="11">
                      {tk.label}
                    </text>
                  ))}

                  {radarNodes.map(({ product: p, x, y }) => {
                    const inSet = displayProducts.some((dp) => dp.slug === p.slug);
                    const isHover = hoveredSlug === p.slug;
                    const fill =
                      p.baseCategory === '移动电源'
                        ? '#00D1FF'
                        : p.edition !== '标准版'
                          ? '#FF6B35'
                          : '#4F8BFF';
                    return (
                      <circle
                        key={p.slug}
                        cx={x}
                        cy={y}
                        r={isHover ? 8.5 : inSet ? 5.5 : 3.5}
                        fill={fill}
                        fillOpacity={inSet ? 0.92 : 0.22}
                        stroke={isHover ? '#FFFFFF' : '#0F1520'}
                        strokeWidth={isHover ? 2 : 1}
                        style={{ cursor: 'pointer', transition: 'all 140ms ease' }}
                        onMouseEnter={() => setHoveredSlug(p.slug)}
                        onMouseLeave={() => setHoveredSlug(null)}
                        onClick={() => onSelectProduct(p)}
                      />
                    );
                  })}
                </svg>

                <div className="rd-chart-legend">
                  <span>
                    <i style={{ background: '#00D1FF' }} /> 移动电源（充电宝）
                  </span>
                  <span>
                    <i style={{ background: '#4F8BFF' }} /> 充电器（充电头 / 桌面站）
                  </span>
                  {hoveredNode ? (
                    <span className="rd-hover-readout">
                      当前悬停：<strong>{hoveredNode.name}</strong>（{hoveredNode.maxPowerW}W ·{' '}
                      {hoveredNode.capacityMah > 0
                        ? hoveredNode.slug === 'ps600n'
                          ? '512Wh'
                          : `${hoveredNode.capacityMah}mAh`
                        : '无内置电池'}
                      ）
                    </span>
                  ) : (
                    <span className="rd-hover-hint">悬停气泡查看参数，点击打开产品详情卡</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {dockMode === 'scenarios' && (
            <div className="rd-pill-board">
              <button
                type="button"
                className={`rd-big-pill ${selectedScenario === 'ALL' ? 'active' : ''}`}
                onClick={() => setSelectedScenario('ALL')}
              >
                <strong>全部场景 ({scopedProducts.length})</strong>
              </button>
              {scenarioGroups.map((g) => (
                <button
                  key={g.key}
                  type="button"
                  className={`rd-big-pill ${selectedScenario === g.key ? 'active' : ''}`}
                  onClick={() => setSelectedScenario(g.key)}
                >
                  <strong>{g.label}</strong>
                  <span>{g.items.length} 款</span>
                </button>
              ))}
            </div>
          )}

          {dockMode === 'protocols' && (
            <div className="rd-multi-board">
              <div className="rd-multi-col">
                <div className="rd-multi-label">快充协议交集（可多选）</div>
                <div className="rd-chip-wrap">
                  {protocolOptions.map((g) => (
                    <button
                      key={g.key}
                      type="button"
                      className={`rd-tag-btn ${selectedProtos.includes(g.key) ? 'active' : ''}`}
                      onClick={() => toggleArr(g.key, setSelectedProtos)}
                    >
                      {g.label} <em>{g.items.length}</em>
                    </button>
                  ))}
                </div>
              </div>
              <div className="rd-multi-col">
                <div className="rd-multi-label">硬件特性交集（可多选）</div>
                <div className="rd-chip-wrap">
                  {featureOptions.map((g) => (
                    <button
                      key={g.key}
                      type="button"
                      className={`rd-tag-btn feat ${selectedFeatures.includes(g.key) ? 'active' : ''}`}
                      onClick={() => toggleArr(g.key, setSelectedFeatures)}
                    >
                      {g.label} <em>{g.items.length}</em>
                    </button>
                  ))}
                </div>
              </div>
              {(selectedProtos.length > 0 || selectedFeatures.length > 0) && (
                <button
                  type="button"
                  className="rd-clear-tags"
                  onClick={() => {
                    setSelectedProtos([]);
                    setSelectedFeatures([]);
                  }}
                >
                  <RotateCcw size={13} /> 清空交集条件
                </button>
              )}
            </div>
          )}

          {dockMode === 'family' && (
            <div className="rd-pill-board">
              <button
                type="button"
                className={`rd-big-pill ${selectedFamily === 'ALL' ? 'active' : ''}`}
                onClick={() => setSelectedFamily('ALL')}
              >
                <strong>全家族 ({scopedProducts.length})</strong>
              </button>
              {familyGroups.map((g) => (
                <button
                  key={g.key}
                  type="button"
                  className={`rd-big-pill ${selectedFamily === g.key ? 'active' : ''}`}
                  onClick={() => setSelectedFamily(g.key)}
                >
                  <strong>{g.label}</strong>
                  <span>{g.items.length} 款</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Results Control Strip: Section Anchors + Grouping Layout Toggle */}
      <section className="rd-results-bar">
        <div className="rd-anchors">
          {displayLayout === 'by-category' && categorySections.length > 1 && (
            <>
              <span className="rd-anchor-label">快速跳至品类：</span>
              {categorySections.map((sec) => (
                <button
                  key={sec.key}
                  type="button"
                  className="rd-anchor-btn"
                  onClick={() => scrollToSection(`rd-sec-${sec.key}`)}
                >
                  {sec.title} <span>{sec.items.length}</span>
                </button>
              ))}
            </>
          )}
          {displayLayout === 'by-axis' && axisGroupedSections.length > 1 && (
            <>
              <span className="rd-anchor-label">当前细分章节：</span>
              {axisGroupedSections.map((sec) => (
                <button
                  key={sec.key}
                  type="button"
                  className="rd-anchor-btn"
                  onClick={() => scrollToSection(`rd-ax-${encodeURIComponent(sec.key)}`)}
                >
                  {sec.label} <span>{sec.items.length}</span>
                </button>
              ))}
            </>
          )}
        </div>

        <div className="rd-layout-switch" role="group" aria-label="结果分组方式">
          <button
            type="button"
            className={displayLayout === 'by-category' ? 'active' : ''}
            onClick={() => setDisplayLayout('by-category')}
          >
            按品类分栏（充电宝 / 充电头 / 线材分开）
          </button>
          <button
            type="button"
            className={displayLayout === 'by-axis' ? 'active' : ''}
            onClick={() => setDisplayLayout('by-axis')}
          >
            按当前指标分段
          </button>
          <button
            type="button"
            className={displayLayout === 'flat' ? 'active' : ''}
            onClick={() => setDisplayLayout('flat')}
          >
            紧凑平铺
          </button>
        </div>
      </section>

      {/* Results Area */}
      <main className="rd-results">
        {displayProducts.length === 0 ? (
          <div className="rd-empty">
            <p>当前筛选组合下暂无匹配产品，可切换品类或清空部分过滤条件。</p>
            <button
              type="button"
              className="rd-empty-reset"
              onClick={() => {
                setCatScope('ALL');
                setSearch('');
                setSelectedAxisGroup('ALL');
                setCableQuickTag('ALL');
                setSelectedScenario('ALL');
                setSelectedProtos([]);
                setSelectedFeatures([]);
                setSelectedFamily('ALL');
                setQuadrant('all');
              }}
            >
              重置全部筛选
            </button>
          </div>
        ) : displayLayout === 'by-category' ? (
          <div className="rd-sections">
            {categorySections.map((sec) => (
              <section key={sec.key} id={`rd-sec-${sec.key}`} className="rd-section-block">
                <header className="rd-section-head">
                  <div>
                    <h2>{sec.title}</h2>
                    <p>{sec.subtitle}</p>
                  </div>
                  <span className="rd-section-count">{sec.items.length} 款</span>
                </header>
                <div className="rd-grid">
                  {sec.items.map((p) => renderProductCard(p, sec.key))}
                </div>
              </section>
            ))}
          </div>
        ) : displayLayout === 'by-axis' ? (
          <div className="rd-sections">
            {axisGroupedSections.map((sec) => (
              <section
                key={sec.key}
                id={`rd-ax-${encodeURIComponent(sec.key)}`}
                className="rd-section-block"
              >
                <header className="rd-section-head">
                  <div>
                    <h2>{sec.label}</h2>
                  </div>
                  <span className="rd-section-count">{sec.items.length} 款</span>
                </header>
                <div className="rd-grid">
                  {sec.items.map((p) => renderProductCard(p, sec.key))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="rd-grid">
            {displayProducts.map((p) => renderProductCard(p, 'flat'))}
          </div>
        )}
      </main>
    </div>
  );
}
