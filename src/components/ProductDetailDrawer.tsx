import { useState, useEffect } from 'react';
import { X, ExternalLink, ShoppingBag, Plane, Cpu, Layers, Check, Plus } from 'lucide-react';
import type { Product } from '../types/product';

interface ProductDetailDrawerProps {
  product: Product | null;
  onClose: () => void;
  theme?: 'dark' | 'light';
  isCompared?: boolean;
  onToggleCompare?: (slug: string) => void;
}

export function ProductDetailDrawer({
  product,
  onClose,
  theme = 'light',
  isCompared = false,
  onToggleCompare,
}: ProductDetailDrawerProps) {
  const [colorIdx, setColorIdx] = useState(0);

  useEffect(() => {
    setColorIdx(0);
  }, [product?.slug]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const activeColor = product.colors[colorIdx];
  const displayImg = activeColor?.img || product.img;

  return (
    <div
      className={`drawer-backdrop ${theme === 'dark' ? 'drawer-dark' : 'drawer-light'}`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div className="drawer-badges">
            <span className="drawer-pill">{product.baseCategory}</span>
            <span className="drawer-pill">{product.series}</span>
            {product.edition !== '标准版' && (
              <span className="drawer-pill accent">{product.edition}</span>
            )}
          </div>
          <button type="button" className="drawer-close" onClick={onClose} aria-label="关闭详情">
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          <div className="drawer-media">
            <img src={displayImg} alt={product.name} />
            {product.colors.length > 0 && (
              <div className="drawer-swatches">
                {product.colors.map((c, idx) => (
                  <button
                    key={c.name + idx}
                    type="button"
                    className={`swatch-btn ${idx === colorIdx ? 'active' : ''}`}
                    onClick={() => setColorIdx(idx)}
                    title={c.name}
                  >
                    <span className="swatch-dot" style={{ backgroundColor: c.hex || '#888' }} />
                    <span>{c.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="drawer-title-row">
            <h2>{product.name}</h2>
            <code className="drawer-slug">{product.slug.toUpperCase()}</code>
          </div>

          {product.tagline && <p className="drawer-tagline">{product.tagline}</p>}

          <div className="drawer-metrics">
            {product.refPrice !== null && (
              <div className="metric-box">
                <span className="metric-k">初上市参考价</span>
                <span className="metric-v">¥{product.refPrice}</span>
              </div>
            )}
            {product.launchDate && (
              <div className="metric-box">
                <span className="metric-k">上市时间</span>
                <span className="metric-v sm">{product.launchDate}</span>
              </div>
            )}
            {product.maxPowerW > 0 && (
              <div className="metric-box">
                <span className="metric-k">最大功率</span>
                <span className="metric-v">{product.maxPowerW}W</span>
              </div>
            )}
            {product.capacityMah > 0 && (
              <div className="metric-box">
                <span className="metric-k">电池容量</span>
                <span className="metric-v">
                  {product.slug === 'ps600n'
                    ? '512Wh'
                    : `${product.capacityMah.toLocaleString()}mAh`}
                </span>
              </div>
            )}
            <div className="metric-box">
              <span className="metric-k">工业形态</span>
              <span className="metric-v sm">{product.formFactor}</span>
            </div>
            <div className="metric-box">
              <span className="metric-k">接口形态</span>
              <span className="metric-v sm">{product.portType}</span>
            </div>
          </div>

          <div className="drawer-actions">
            <a
              href={product.url}
              target="_blank"
              rel="noopener noreferrer"
              className="drawer-btn primary"
            >
              <ExternalLink size={16} />
              <span>访问酷态科官网详情页</span>
            </a>
            {product.buyUrl && (
              <a
                href={product.buyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="drawer-btn secondary"
              >
                <ShoppingBag size={16} />
                <span>官方京东购买</span>
              </a>
            )}
            {onToggleCompare && (
              <button
                type="button"
                className={`drawer-btn ghost ${isCompared ? 'active' : ''}`}
                onClick={() => onToggleCompare(product.slug)}
              >
                {isCompared ? <Check size={16} /> : <Plus size={16} />}
                <span>{isCompared ? '已加入对比' : '加入参数对比'}</span>
              </button>
            )}
          </div>

          {product.capacityMah > 0 && (
            <div className="drawer-info-strip">
              <Plane size={15} />
              <span>
                航空携带参考：{product.boarding}（约 {product.capacityWh}Wh）
              </span>
            </div>
          )}

          {product.protocols.length > 0 && (
            <div className="drawer-section">
              <h3>
                <Cpu size={14} /> 兼容快充协议
              </h3>
              <div className="tag-cloud">
                {product.protocols.map((pr) => (
                  <span key={pr} className="tag-chip">
                    {pr}
                  </span>
                ))}
              </div>
            </div>
          )}

          {(product.features.length > 0 || product.scenarios.length > 0) && (
            <div className="drawer-section">
              <h3>
                <Layers size={14} /> 特性与适用场景
              </h3>
              <div className="tag-cloud">
                {product.features.map((f) => (
                  <span key={f} className="tag-chip feature">
                    {f}
                  </span>
                ))}
                {product.scenarios.map((s) => (
                  <span key={s} className="tag-chip scenario">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="drawer-section">
            <h3>规格参数明细</h3>
            <dl className="spec-dl">
              {product.params.length > 0 ? (
                product.params.map((pm) => (
                  <div key={pm.name} className="spec-row">
                    <dt>{pm.name}</dt>
                    <dd>{pm.value || '—'}</dd>
                  </div>
                ))
              ) : (
                <>
                  {product.portsText && (
                    <div className="spec-row">
                      <dt>接口配置</dt>
                      <dd>{product.portsText}</dd>
                    </div>
                  )}
                  {product.screen && (
                    <div className="spec-row">
                      <dt>屏幕显示</dt>
                      <dd>{product.screen}</dd>
                    </div>
                  )}
                  <div className="spec-row">
                    <dt>官网分类</dt>
                    <dd>{product.officialSubcat}</dd>
                  </div>
                </>
              )}
              <div className="spec-row">
                <dt>官网直达链接</dt>
                <dd>
                  <a href={product.url} target="_blank" rel="noopener noreferrer" className="inline-url">
                    {product.url}
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
