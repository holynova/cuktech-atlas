import { useMemo, useState } from 'react';
import {
  Search,
  ExternalLink,
  Grid2x2,
  TableProperties,
  LayoutGrid,
  Plus,
  Check,
  X,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { CLASSIFICATION_AXES, groupProductsByAxis } from '../data/taxonomy';
import type { AxisKey, Product } from '../types/product';

interface ProtoWorkbenchProps {
  products: Product[];
  onSelectProduct: (p: Product) => void;
  compareSlugs: string[];
  onToggleCompare: (slug: string) => void;
  onClearCompare: () => void;
}

type ViewMode = 'grouped' | 'table' | 'matrix';

const QUICK_FILTERS = [
  { id: 'screen', label: '带屏/数显', test: (p: Product) => p.features.includes('万象屏 / 数显') },
  { id: 'cable', label: '自带线/伸缩线', test: (p: Product) => p.features.includes('自带线 / 伸缩线') },
  { id: 'xiaomi', label: '小米澎湃秒充', test: (p: Product) => p.protocols.includes('小米澎湃秒充') },
  { id: 'pd31', label: 'PD 3.1 / 140W+', test: (p: Product) => p.protocols.includes('PD3.1') || p.maxPowerW >= 140 },
  { id: 'flight', label: '可随身登机 ≤100Wh', test: (p: Product) => p.capacityMah > 0 && p.capacityWh <= 100 },
  { id: 'limited', label: '联名/新年限定', test: (p: Product) => p.edition !== '标准版' },
];

export function ProtoWorkbench({
  products,
  onSelectProduct,
  compareSlugs,
  onToggleCompare,
  onClearCompare,
}: ProtoWorkbenchProps) {
  const [axisKey, setAxisKey] = useState<AxisKey>('baseCategory');
  const [viewMode, setViewMode] = useState<ViewMode>('grouped');
  const [rowAxis, setRowAxis] = useState<AxisKey>('numberFamily');
  const [colAxis, setColAxis] = useState<AxisKey>('baseCategory');
  const [matrixSelection, setMatrixSelection] = useState<{ row: string; col: string } | null>(null);
  const [search, setSearch] = useState('');
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [activeGroupKey, setActiveGroupKey] = useState<string>('ALL');
  const [showCompareModal, setShowCompareModal] = useState(false);

  const toggleFilter = (id: string) => {
    setActiveFilters((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (q) {
        const hay = `${p.name} ${p.slug} ${p.tagline} ${p.series} ${p.protocols.join(' ')} ${p.features.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      for (const fid of activeFilters) {
        const rule = QUICK_FILTERS.find((f) => f.id === fid);
        if (rule && !rule.test(p)) return false;
      }
      return true;
    });
  }, [products, search, activeFilters]);

  const groups = useMemo(() => groupProductsByAxis(filtered, axisKey), [filtered, axisKey]);

  const visibleGroups = useMemo(() => {
    if (activeGroupKey === 'ALL') return groups;
    return groups.filter((g) => g.key === activeGroupKey);
  }, [groups, activeGroupKey]);

  // 2D Matrix data
  const matrixData = useMemo(() => {
    const rowGroups = groupProductsByAxis(filtered, rowAxis);
    const colGroups = groupProductsByAxis(filtered, colAxis);
    const rowKeys = rowGroups.map((r) => r.key);
    const colKeys = colGroups.map((c) => c.key);

    const grid = new Map<string, Product[]>();
    for (const rk of rowKeys) {
      for (const ck of colKeys) {
        grid.set(`${rk}__${ck}`, []);
      }
    }

    for (const p of filtered) {
      const rVals = Array.isArray(p[rowAxis]) ? (p[rowAxis] as string[]) : [String(p[rowAxis] || '未分类')];
      const cVals = Array.isArray(p[colAxis]) ? (p[colAxis] as string[]) : [String(p[colAxis] || '未分类')];
      for (const rv of rVals) {
        for (const cv of cVals) {
          const k = `${rv}__${cv}`;
          if (grid.has(k)) {
            grid.get(k)!.push(p);
          }
        }
      }
    }

    return { rowKeys, colKeys, grid };
  }, [filtered, rowAxis, colAxis]);

  const compareItems = useMemo(
    () => compareSlugs.map((s) => products.find((p) => p.slug === s)).filter(Boolean) as Product[],
    [compareSlugs, products]
  );

  const activeAxisDef = CLASSIFICATION_AXES.find((a) => a.key === axisKey)!;

  return (
    <div className="wb-shell">
      {/* Control Header */}
      <section className="wb-controls">
        <div className="wb-head-row">
          <div>
            <h1 className="wb-title">酷态科全系参数实验台</h1>
            <p className="wb-subtitle">
              {activeAxisDef.description} · 当前命中 <strong>{filtered.length}</strong> / {products.length} 款官方产品
            </p>
          </div>

          <div className="wb-right-tools">
            <div className="wb-search-box">
              <Search size={15} />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜型号 / 功率 / 协议 (如 15号, PD3.1, 三体, 伸缩线)..."
                aria-label="搜索酷态科产品"
              />
            </div>

            <div className="wb-view-switch" role="group" aria-label="视图模式">
              <button
                type="button"
                className={viewMode === 'grouped' ? 'active' : ''}
                onClick={() => setViewMode('grouped')}
              >
                <LayoutGrid size={14} />
                <span>分组卡片</span>
              </button>
              <button
                type="button"
                className={viewMode === 'table' ? 'active' : ''}
                onClick={() => setViewMode('table')}
              >
                <TableProperties size={14} />
                <span>参数总表</span>
              </button>
              <button
                type="button"
                className={viewMode === 'matrix' ? 'active' : ''}
                onClick={() => {
                  setViewMode('matrix');
                  setMatrixSelection(null);
                }}
              >
                <Grid2x2 size={14} />
                <span>二维透视矩阵</span>
              </button>
            </div>
          </div>
        </div>

        {/* 12-Axis Rapid Switcher */}
        <div className="wb-axis-strip" role="tablist" aria-label="分类维度切换">
          <span className="wb-strip-label">
            <SlidersHorizontal size={13} /> 分类维度
          </span>
          <div className="wb-axis-pills">
            {CLASSIFICATION_AXES.map((ax) => (
              <button
                key={ax.key}
                type="button"
                role="tab"
                aria-selected={axisKey === ax.key && viewMode !== 'matrix'}
                className={`wb-axis-pill ${axisKey === ax.key && viewMode !== 'matrix' ? 'active' : ''}`}
                onClick={() => {
                  setAxisKey(ax.key);
                  setActiveGroupKey('ALL');
                  if (viewMode === 'matrix') setViewMode('grouped');
                }}
              >
                {ax.shortLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Filter Chips + Group Jump Chips */}
        <div className="wb-filter-row">
          <div className="wb-chip-group">
            {QUICK_FILTERS.map((f) => {
              const on = activeFilters.includes(f.id);
              return (
                <button
                  key={f.id}
                  type="button"
                  className={`wb-filter-chip ${on ? 'active' : ''}`}
                  onClick={() => toggleFilter(f.id)}
                >
                  {f.label}
                </button>
              );
            })}
            {(activeFilters.length > 0 || search) && (
              <button
                type="button"
                className="wb-reset-btn"
                onClick={() => {
                  setActiveFilters([]);
                  setSearch('');
                  setActiveGroupKey('ALL');
                }}
              >
                <RotateCcw size={13} /> 重置
              </button>
            )}
          </div>

          {viewMode !== 'matrix' && groups.length > 1 && (
            <div className="wb-group-jumps">
              <button
                type="button"
                className={`wb-jump-pill ${activeGroupKey === 'ALL' ? 'active' : ''}`}
                onClick={() => setActiveGroupKey('ALL')}
              >
                全部分组 ({groups.length})
              </button>
              {groups.map((g) => (
                <button
                  key={g.key}
                  type="button"
                  className={`wb-jump-pill ${activeGroupKey === g.key ? 'active' : ''}`}
                  onClick={() => setActiveGroupKey(g.key)}
                >
                  {g.label} <span className="cnt">{g.items.length}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Main Content */}
      <main className="wb-main">
        {filtered.length === 0 ? (
          <div className="wb-empty">
            <p>当前筛选条件下暂无匹配型号。</p>
            <button
              type="button"
              onClick={() => {
                setActiveFilters([]);
                setSearch('');
                setActiveGroupKey('ALL');
              }}
            >
              清空筛选条件
            </button>
          </div>
        ) : viewMode === 'grouped' ? (
          <div className="wb-groups">
            {visibleGroups.map((g) => (
              <section key={g.key} className="wb-group-block">
                <div className="wb-group-header">
                  <h2>{g.label}</h2>
                  <span className="wb-group-count">{g.items.length} 款</span>
                </div>
                <div className="wb-card-grid">
                  {g.items.map((p) => {
                    const compared = compareSlugs.includes(p.slug);
                    return (
                      <article key={`${g.key}-${p.slug}`} className="wb-card">
                        <div className="wb-card-top">
                          <span className="wb-badge-cat">{p.series}</span>
                          {p.edition !== '标准版' && (
                            <span className="wb-badge-ed">{p.edition}</span>
                          )}
                          <button
                            type="button"
                            className={`wb-compare-mini ${compared ? 'active' : ''}`}
                            onClick={() => onToggleCompare(p.slug)}
                            title={compared ? '移出对比' : '加入参数对比'}
                          >
                            {compared ? <Check size={12} /> : <Plus size={12} />}
                            <span>对比</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          className="wb-card-media"
                          onClick={() => onSelectProduct(p)}
                        >
                          <img src={p.img} alt={p.name} loading="lazy" />
                        </button>

                        <div className="wb-card-body">
                          <button
                            type="button"
                            className="wb-card-title"
                            onClick={() => onSelectProduct(p)}
                          >
                            {p.name}
                          </button>
                          <p className="wb-card-desc">{p.tagline || p.officialSubcat}</p>

                          <div className="wb-telemetry-row">
                            {p.maxPowerW > 0 && (
                              <span className="wb-tel power">{p.maxPowerW}W</span>
                            )}
                            {p.capacityMah > 0 && (
                              <span className="wb-tel cap">
                                {p.slug === 'ps600n' ? '512Wh' : `${p.capacityMah.toLocaleString()}mAh`}
                              </span>
                            )}
                            <span className="wb-tel form">{p.formFactor}</span>
                          </div>
                        </div>

                        <div className="wb-card-foot">
                          <button
                            type="button"
                            className="wb-foot-detail"
                            onClick={() => onSelectProduct(p)}
                          >
                            完整规格
                          </button>
                          <a
                            href={p.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="wb-foot-official"
                          >
                            <span>官网详情</span>
                            <ExternalLink size={12} />
                          </a>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        ) : viewMode === 'table' ? (
          <div className="wb-table-wrap">
            {visibleGroups.map((g) => (
              <section key={g.key} className="wb-table-section">
                <div className="wb-group-header">
                  <h2>{g.label}</h2>
                  <span className="wb-group-count">{g.items.length} 款</span>
                </div>
                <div className="wb-table-scroll">
                  <table className="wb-table">
                    <thead>
                      <tr>
                        <th>图览</th>
                        <th>产品名称 / 型号</th>
                        <th>系列</th>
                        <th>最大功率</th>
                        <th>电池容量 / 登机</th>
                        <th>接口配置</th>
                        <th>快充协议</th>
                        <th>操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {g.items.map((p) => {
                        const compared = compareSlugs.includes(p.slug);
                        return (
                          <tr key={`${g.key}-${p.slug}`}>
                            <td>
                              <img src={p.img} alt={p.name} className="wb-tbl-thumb" loading="lazy" />
                            </td>
                            <td>
                              <button
                                type="button"
                                className="wb-tbl-name"
                                onClick={() => onSelectProduct(p)}
                              >
                                {p.name}
                              </button>
                              <div className="wb-tbl-sub">{p.tagline || p.formFactor}</div>
                            </td>
                            <td>
                              <span className="wb-tbl-pill">{p.series}</span>
                            </td>
                            <td className="num">
                              {p.maxPowerW > 0 ? <strong className="watt">{p.maxPowerW}W</strong> : '—'}
                            </td>
                            <td className="num">
                              {p.capacityMah > 0 ? (
                                <div>
                                  <strong>
                                    {p.slug === 'ps600n'
                                      ? '512Wh'
                                      : `${p.capacityMah.toLocaleString()}mAh`}
                                  </strong>
                                  <div className="wb-tbl-sub">
                                    {p.capacityWh <= 100 ? '可登机' : p.capacityWh <= 160 ? '需报备' : '不可登机'}
                                  </div>
                                </div>
                              ) : (
                                '—'
                              )}
                            </td>
                            <td>{p.portsText || p.portType}</td>
                            <td>
                              <div className="wb-tbl-protos">
                                {p.protocols.slice(0, 4).map((pr) => (
                                  <span key={pr}>{pr}</span>
                                ))}
                              </div>
                            </td>
                            <td>
                              <div className="wb-tbl-actions">
                                <button
                                  type="button"
                                  className={`wb-compare-mini ${compared ? 'active' : ''}`}
                                  onClick={() => onToggleCompare(p.slug)}
                                >
                                  {compared ? '已选' : '+对比'}
                                </button>
                                <a
                                  href={p.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="wb-tbl-link"
                                >
                                  官网 <ExternalLink size={12} />
                                </a>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            ))}
          </div>
        ) : (
          /* 2D Pivot Matrix Mode */
          <div className="wb-matrix-stage">
            <div className="wb-matrix-controls">
              <label>
                <span>行轴（纵列分类）</span>
                <select
                  value={rowAxis}
                  onChange={(e) => {
                    setRowAxis(e.target.value as AxisKey);
                    setMatrixSelection(null);
                  }}
                >
                  {CLASSIFICATION_AXES.map((ax) => (
                    <option key={ax.key} value={ax.key}>
                      {ax.label}
                    </option>
                  ))}
                </select>
              </label>
              <span className="wb-matrix-x">×</span>
              <label>
                <span>列轴（横向分类）</span>
                <select
                  value={colAxis}
                  onChange={(e) => {
                    setColAxis(e.target.value as AxisKey);
                    setMatrixSelection(null);
                  }}
                >
                  {CLASSIFICATION_AXES.map((ax) => (
                    <option key={ax.key} value={ax.key}>
                      {ax.label}
                    </option>
                  ))}
                </select>
              </label>
              {matrixSelection && (
                <button
                  type="button"
                  className="wb-reset-btn"
                  onClick={() => setMatrixSelection(null)}
                >
                  清除单元格聚焦 ({matrixSelection.row} × {matrixSelection.col})
                </button>
              )}
            </div>

            <div className="wb-matrix-scroll">
              <table className="wb-matrix-table">
                <thead>
                  <tr>
                    <th className="corner">行 \ 列</th>
                    {matrixData.colKeys.map((ck) => (
                      <th key={ck}>{ck}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {matrixData.rowKeys.map((rk) => (
                    <tr key={rk}>
                      <th>{rk}</th>
                      {matrixData.colKeys.map((ck) => {
                        const cellItems = matrixData.grid.get(`${rk}__${ck}`) || [];
                        const isSel =
                          matrixSelection?.row === rk && matrixSelection?.col === ck;
                        return (
                          <td
                            key={ck}
                            className={`${cellItems.length > 0 ? 'filled' : 'empty'} ${isSel ? 'selected' : ''}`}
                          >
                            {cellItems.length > 0 ? (
                              <button
                                type="button"
                                className="wb-cell-btn"
                                onClick={() =>
                                  setMatrixSelection(isSel ? null : { row: rk, col: ck })
                                }
                              >
                                <span className="wb-cell-count">{cellItems.length}</span>
                                <div className="wb-cell-thumbs">
                                  {cellItems.slice(0, 3).map((item) => (
                                    <img key={item.slug} src={item.img} alt={item.name} />
                                  ))}
                                </div>
                              </button>
                            ) : (
                              <span className="wb-cell-dash">·</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {matrixSelection && (
              <div className="wb-matrix-detail">
                <div className="wb-group-header">
                  <h2>
                    交叉聚焦：{matrixSelection.row} × {matrixSelection.col}
                  </h2>
                  <span className="wb-group-count">
                    {(matrixData.grid.get(`${matrixSelection.row}__${matrixSelection.col}`) || []).length} 款
                  </span>
                </div>
                <div className="wb-card-grid">
                  {(matrixData.grid.get(`${matrixSelection.row}__${matrixSelection.col}`) || []).map((p) => (
                    <article key={p.slug} className="wb-card">
                      <button
                        type="button"
                        className="wb-card-media"
                        onClick={() => onSelectProduct(p)}
                      >
                        <img src={p.img} alt={p.name} loading="lazy" />
                      </button>
                      <div className="wb-card-body">
                        <button
                          type="button"
                          className="wb-card-title"
                          onClick={() => onSelectProduct(p)}
                        >
                          {p.name}
                        </button>
                        <p className="wb-card-desc">{p.tagline || p.officialSubcat}</p>
                        <div className="wb-telemetry-row">
                          {p.maxPowerW > 0 && <span className="wb-tel power">{p.maxPowerW}W</span>}
                          {p.capacityMah > 0 && (
                            <span className="wb-tel cap">
                              {p.slug === 'ps600n' ? '512Wh' : `${p.capacityMah.toLocaleString()}mAh`}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="wb-card-foot">
                        <button
                          type="button"
                          className="wb-foot-detail"
                          onClick={() => onSelectProduct(p)}
                        >
                          完整规格
                        </button>
                        <a
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="wb-foot-official"
                        >
                          <span>官网详情</span>
                          <ExternalLink size={12} />
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Sticky Compare Bar */}
      {compareItems.length > 0 && (
        <div className="wb-compare-dock">
          <div className="wb-compare-dock-inner">
            <div className="wb-compare-chips">
              <span className="wb-compare-label">已选对比 ({compareItems.length}/4)</span>
              {compareItems.map((p) => (
                <span key={p.slug} className="wb-compare-chip">
                  <img src={p.img} alt="" />
                  <span>{p.name}</span>
                  <button
                    type="button"
                    onClick={() => onToggleCompare(p.slug)}
                    aria-label={`移除 ${p.name}`}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
            <div className="wb-compare-actions">
              <button type="button" className="wb-clear-cmp" onClick={onClearCompare}>
                清空
              </button>
              <button
                type="button"
                className="wb-open-cmp"
                onClick={() => setShowCompareModal(true)}
              >
                开始对比参数
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Side-by-side Compare Overlay */}
      {showCompareModal && compareItems.length > 0 && (
        <div className="drawer-backdrop drawer-dark" onClick={() => setShowCompareModal(false)}>
          <div className="wb-cmp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <h2>多机型参数并排对比</h2>
              <button
                type="button"
                className="drawer-close"
                onClick={() => setShowCompareModal(false)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="wb-cmp-scroll">
              <table className="wb-cmp-table">
                <thead>
                  <tr>
                    <th>对比维度</th>
                    {compareItems.map((p) => (
                      <th key={p.slug}>
                        <img src={p.img} alt={p.name} className="wb-cmp-img" />
                        <div className="wb-cmp-name">{p.name}</div>
                        <a
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="wb-cmp-url"
                        >
                          官网详情 <ExternalLink size={11} />
                        </a>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th>品类 / 系列</th>
                    {compareItems.map((p) => (
                      <td key={p.slug}>
                        {p.baseCategory} · {p.series}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>最大输出功率</th>
                    {compareItems.map((p) => (
                      <td key={p.slug} className="num">
                        {p.maxPowerW > 0 ? `${p.maxPowerW}W` : '—'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>电池容量 / 登机</th>
                    {compareItems.map((p) => (
                      <td key={p.slug} className="num">
                        {p.capacityMah > 0
                          ? `${p.slug === 'ps600n' ? '512Wh' : `${p.capacityMah.toLocaleString()}mAh`} (${p.boarding})`
                          : '无内置电池'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>工业形态</th>
                    {compareItems.map((p) => (
                      <td key={p.slug}>{p.formFactor}</td>
                    ))}
                  </tr>
                  <tr>
                    <th>接口配置</th>
                    {compareItems.map((p) => (
                      <td key={p.slug}>{p.portsText || p.portType}</td>
                    ))}
                  </tr>
                  <tr>
                    <th>输入 / 输出明细</th>
                    {compareItems.map((p) => (
                      <td key={p.slug}>
                        {p.inputPower ? `入 ${p.inputPower} / ` : ''}
                        {p.outputPower ? `出 ${p.outputPower}` : '见详情页'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>屏幕与数显</th>
                    {compareItems.map((p) => (
                      <td key={p.slug}>{p.screen || '—'}</td>
                    ))}
                  </tr>
                  <tr>
                    <th>兼容协议</th>
                    {compareItems.map((p) => (
                      <td key={p.slug}>{p.protocols.join('、') || '—'}</td>
                    ))}
                  </tr>
                  <tr>
                    <th>尺寸与重量</th>
                    {compareItems.map((p) => (
                      <td key={p.slug} className="num">
                        {[p.dimensions, p.weight].filter(Boolean).join(' · ') || '—'}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
