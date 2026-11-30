import { useMemo, useState } from 'react';
import { ExternalLink, ArrowUpRight, Search, Sparkles, Compass } from 'lucide-react';
import { CLASSIFICATION_AXES, groupProductsByAxis } from '../data/taxonomy';
import type { AxisKey, Product } from '../types/product';

interface ProtoEditorialProps {
  products: Product[];
  onSelectProduct: (p: Product) => void;
}

const EDITORIAL_LENSES: { axis: AxisKey; title: string; summary: string }[] = [
  { axis: 'numberFamily', title: '编号家族谱系', summary: '6号至30号数字旗舰与CP生活序列全谱系展开' },
  { axis: 'powerTier', title: '功率阶梯画卷', summary: '从300W+桌面怪兽到40W轻盈随身充的能级跨度' },
  { axis: 'formFactor', title: '工业形态演化', summary: '柱状电能棒、超薄磁吸卡、桌面基站与模块风扇' },
  { axis: 'capacityTier', title: '容量与续航图谱', summary: '6000mAh口袋块至40000mAh电能仓与512Wh储能' },
  { axis: 'boarding', title: '差旅登机边界', summary: '按民航100Wh/160Wh能量标准精准划分随行边界' },
  { axis: 'features', title: '核心黑科技图鉴', summary: '万象屏、氮化镓、ADC协议转换与硅碳负极电芯' },
  { axis: 'edition', title: '联名与限定档案', summary: '三体联名、太空系列及2024–2026新年限定藏品' },
  { axis: 'baseCategory', title: '官方全类目总览', summary: '对齐cuktech.com.cn四大硬件板块完整收录' },
];

export function ProtoEditorial({ products, onSelectProduct }: ProtoEditorialProps) {
  const [axisKey, setAxisKey] = useState<AxisKey>('numberFamily');
  const [search, setSearch] = useState('');
  const [selectedColorBySlug, setSelectedColorBySlug] = useState<Record<string, number>>({});
  const [showAllAxes, setShowAllAxes] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      `${p.name} ${p.slug} ${p.tagline} ${p.series} ${p.formFactor} ${p.protocols.join(' ')}`
        .toLowerCase()
        .includes(q)
    );
  }, [products, search]);

  const groups = useMemo(() => groupProductsByAxis(filtered, axisKey), [filtered, axisKey]);
  const activeLens = EDITORIAL_LENSES.find((l) => l.axis === axisKey);
  const activeAxisMeta = CLASSIFICATION_AXES.find((a) => a.key === axisKey)!;

  const scrollToChapter = (key: string) => {
    const el = document.getElementById(`ed-chapter-${encodeURIComponent(key)}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="ed-shell">
      {/* Gallery Header */}
      <section className="ed-hero">
        <div className="ed-hero-inner">
          <div className="ed-hero-copy">
            <h1>酷态科工业设计年鉴</h1>
            <p className="ed-lead">
              {activeLens ? activeLens.summary : activeAxisMeta.description}
            </p>
          </div>
          <div className="ed-hero-search">
            <Search size={16} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="检索年鉴收录型号或特性..."
              aria-label="检索年鉴产品"
            />
          </div>
        </div>

        {/* Lens Switcher Bar */}
        <div className="ed-lens-bar">
          <div className="ed-lens-grid">
            {EDITORIAL_LENSES.map((lens) => {
              const active = lens.axis === axisKey;
              return (
                <button
                  key={lens.axis}
                  type="button"
                  className={`ed-lens-card ${active ? 'active' : ''}`}
                  onClick={() => setAxisKey(lens.axis)}
                >
                  <span className="ed-lens-title">{lens.title}</span>
                  <span className="ed-lens-sub">{lens.summary}</span>
                </button>
              );
            })}
          </div>

          <div className="ed-extra-axes">
            <button
              type="button"
              className="ed-more-toggle"
              onClick={() => setShowAllAxes((v) => !v)}
            >
              <Compass size={14} />
              <span>{showAllAxes ? '收起其余分类视角' : '更多分类轴（接口/协议/场景/系列）'}</span>
            </button>
            {showAllAxes && (
              <div className="ed-extra-pills">
                {CLASSIFICATION_AXES.filter(
                  (a) => !EDITORIAL_LENSES.some((l) => l.axis === a.key)
                ).map((ax) => (
                  <button
                    key={ax.key}
                    type="button"
                    className={`ed-extra-pill ${axisKey === ax.key ? 'active' : ''}`}
                    onClick={() => setAxisKey(ax.key)}
                  >
                    {ax.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Two-Column Editorial Layout: Sticky Chapter Rail + Visual Plates */}
      <div className="ed-layout">
        <aside className="ed-rail" aria-label="章节目录">
          <div className="ed-rail-head">
            <span>当前分类目录</span>
            <strong>{activeAxisMeta.shortLabel}</strong>
          </div>
          <ul className="ed-chapter-list">
            {groups.map((g) => (
              <li key={g.key}>
                <button type="button" onClick={() => scrollToChapter(g.key)}>
                  <span className="ed-ch-name">{g.label}</span>
                  <span className="ed-ch-count">{g.items.length}</span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <main className="ed-chapters">
          {groups.map((g) => (
            <section
              key={g.key}
              id={`ed-chapter-${encodeURIComponent(g.key)}`}
              className="ed-chapter"
            >
              <header className="ed-chapter-head">
                <div>
                  <h2>{g.label}</h2>
                </div>
                <span className="ed-chapter-badge">收录 {g.items.length} 款</span>
              </header>

              <div className="ed-plate-grid">
                {g.items.map((p) => {
                  const activeColorIdx = selectedColorBySlug[p.slug] ?? 0;
                  const activeColor = p.colors[activeColorIdx];
                  const imgSrc = activeColor?.img || p.img;

                  return (
                    <article key={`${g.key}-${p.slug}`} className="ed-plate">
                      <div className="ed-plate-media" onClick={() => onSelectProduct(p)}>
                        <img src={imgSrc} alt={p.name} loading="lazy" />
                        {p.edition !== '标准版' && (
                          <span className="ed-plate-edition">
                            <Sparkles size={11} /> {p.edition}
                          </span>
                        )}
                      </div>

                      <div className="ed-plate-content">
                        <div className="ed-plate-meta-row">
                          <span className="ed-plate-series">{p.series}</span>
                          {p.colors.length > 0 && (
                            <div className="ed-swatches" aria-label="机身配色切换">
                              {p.colors.map((c, idx) => (
                                <button
                                  key={c.name + idx}
                                  type="button"
                                  className={`ed-swatch ${idx === activeColorIdx ? 'active' : ''}`}
                                  style={{ backgroundColor: c.hex || '#9ca3af' }}
                                  title={`${c.name}配色预览`}
                                  aria-label={`预览 ${c.name}`}
                                  onClick={() =>
                                    setSelectedColorBySlug((prev) => ({
                                      ...prev,
                                      [p.slug]: idx,
                                    }))
                                  }
                                />
                              ))}
                            </div>
                          )}
                        </div>

                        <h3 className="ed-plate-title">
                          <button type="button" onClick={() => onSelectProduct(p)}>
                            {p.name}
                          </button>
                        </h3>
                        <p className="ed-plate-desc">{p.tagline || p.formFactor}</p>

                        <div className="ed-plate-specs">
                          {p.maxPowerW > 0 && <span>{p.maxPowerW}W MAX</span>}
                          {p.capacityMah > 0 && (
                            <span>
                              {p.slug === 'ps600n'
                                ? '512Wh'
                                : `${p.capacityMah.toLocaleString()}mAh`}
                            </span>
                          )}
                          <span>{p.portType}</span>
                        </div>

                        <div className="ed-plate-actions">
                          <button
                            type="button"
                            className="ed-btn-detail"
                            onClick={() => onSelectProduct(p)}
                          >
                            参数卡片
                          </button>
                          <a
                            href={p.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ed-btn-official"
                          >
                            <span>官网链接</span>
                            <ArrowUpRight size={14} />
                          </a>
                          {p.buyUrl && (
                            <a
                              href={p.buyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ed-btn-buy"
                              title="京东官方旗舰店"
                            >
                              <ExternalLink size={13} />
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </main>
      </div>
    </div>
  );
}
