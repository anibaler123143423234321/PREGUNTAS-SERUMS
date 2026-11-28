import React, { useState, useMemo, useEffect } from 'react';
import { Star, CheckCircle2, AlertCircle, ExternalLink, Search, X, ChevronRight } from 'lucide-react';
import { ACADEMIES_DATA, SERUMS_STRATEGY_TIPS, OFFICIAL_RESOURCES } from '../../data/academiesData';

const FILTERS = [
  { id: 'all', label: 'Todas' },
  { id: 'serums', label: 'Fuertes en SERUMS' },
  { id: 'residentado', label: 'Residentado' },
  { id: 'enam', label: 'ENAM' },
  { id: 'accessible', label: 'Precio accesible' }
];

const TIER_CLASS = {
  Accesible: 'is-low',
  Medio: 'is-mid'
};

// Primer monto del rango de precios: 'S/. 1,200 - S/. 2,800' -> 1200
const startPrice = (a) => Number((a.priceRange.match(/\d[\d,]*/) || ['0'])[0].replace(/,/g, ''));
const fromPrice = (a) => a.priceRange.split(' - ')[0];
const fmt = (n) => Number(n).toFixed(1);

const TOP_RATED = [...ACADEMIES_DATA].sort((a, b) => b.rating - a.rating)[0];
const CHEAPEST = [...ACADEMIES_DATA].sort((a, b) => startPrice(a) - startPrice(b))[0];
const ACCESSIBLE_SERUMS = ACADEMIES_DATA
  .filter((a) => a.priceTier === 'Accesible')
  .sort((a, b) => b.serumsFocus - a.serumsFocus)[0];

// Quita la numeración "1. " de los títulos de los consejos
const cleanTipTitle = (title) => title.replace(/^\d+\.\s*/, '');

function AcademyAvatar({ academy, size = 40 }) {
  return (
    <span className="academy-avatar" style={{ width: size, height: size, fontSize: size > 40 ? '1.05rem' : '0.875rem' }} aria-hidden="true">
      {academy.logoInitials}
    </span>
  );
}

function TierPill({ tier }) {
  return <span className={`tier-pill ${TIER_CLASS[tier] || 'is-high'}`}>{tier}</span>;
}

function SerumsMeter({ value }) {
  return (
    <span className="serums-meter" aria-label={`Enfoque SERUMS ${fmt(value)} de 10`}>
      <span className="serums-meter-track" aria-hidden="true">
        <span className="serums-meter-fill" style={{ width: `${(value / 10) * 100}%` }} />
      </span>
      <strong>{fmt(value)}</strong>
    </span>
  );
}

export function AcademiesRanking() {
  const [filterType, setFilterType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAcademy, setSelectedAcademy] = useState(null);

  const filteredAcademies = useMemo(() => {
    let list = [...ACADEMIES_DATA];

    if (filterType === 'serums') {
      list = list.filter((a) => a.serumsFocus >= 9.0).sort((a, b) => b.serumsFocus - a.serumsFocus);
    } else if (filterType === 'residentado') {
      list = list.filter((a) => a.residentadoFocus >= 9.0).sort((a, b) => b.residentadoFocus - a.residentadoFocus);
    } else if (filterType === 'enam') {
      list = list.filter((a) => a.enamFocus >= 9.0).sort((a, b) => b.enamFocus - a.enamFocus);
    } else if (filterType === 'accessible') {
      list = list.filter((a) => a.priceTier === 'Accesible' || a.priceTier === 'Medio');
    }

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      list = list.filter((a) =>
        a.name.toLowerCase().includes(term) ||
        a.tagline.toLowerCase().includes(term) ||
        a.highlights.some((h) => h.toLowerCase().includes(term)) ||
        a.platformType.toLowerCase().includes(term)
      );
    }

    return list;
  }, [filterType, searchTerm]);

  useEffect(() => {
    if (!selectedAcademy) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setSelectedAcademy(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedAcademy]);

  const highlights = [
    TOP_RATED && { label: 'Puntaje general más alto', academy: TOP_RATED, note: `${fmt(TOP_RATED.rating)} / 10 · ${TOP_RATED.priceRange}` },
    ACCESSIBLE_SERUMS && { label: 'Accesible y fuerte en SERUMS', academy: ACCESSIBLE_SERUMS, note: `SERUMS ${fmt(ACCESSIBLE_SERUMS.serumsFocus)} · desde ${fromPrice(ACCESSIBLE_SERUMS)}` },
    CHEAPEST && { label: 'Precio de entrada más bajo', academy: CHEAPEST, note: `Desde ${fromPrice(CHEAPEST)} · SERUMS ${fmt(CHEAPEST.serumsFocus)}` }
  ].filter(Boolean);

  const openAcademy = (a) => setSelectedAcademy(a);
  const onRowKey = (e, a) => {
    if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      openAcademy(a);
    }
  };

  return (
    <div className="academies-dashboard" id="academies-dashboard">
      <header className="page-head">
        <div>
          <span className="eyebrow">Academias</span>
          <h1 className="page-title">Academias de preparación en Perú</h1>
          <p className="page-lead">
            Una comparación orientativa de {ACADEMIES_DATA.length} academias para el SERUMS, el ENAM y el Residentado: enfoque, material y precio aproximado.
          </p>
        </div>
      </header>

      <p className="academies-note">
        <AlertCircle size={16} aria-hidden="true" />
        <span>
          Los puntajes son referenciales: no son oficiales ni los entregan las academias. Confirma precios, horarios y modalidades en la web de cada una antes de pagar.
        </span>
      </p>

      <div className="academy-highlights">
        {highlights.map((h) => (
          <button key={h.label} type="button" className="academy-highlight" onClick={() => openAcademy(h.academy)}>
            <span className="academy-highlight-label">{h.label}</span>
            <span className="academy-highlight-name">
              <AcademyAvatar academy={h.academy} size={32} />
              {h.academy.shortName || h.academy.name}
            </span>
            <span className="academy-highlight-note">{h.note}</span>
          </button>
        ))}
      </div>

      <div className="tutor-filter-bar">
        <div className="academies-toolbar">
          <div className="filter-row" role="radiogroup" aria-label="Filtrar academias">
            {FILTERS.map((f) => {
              const isSelected = filterType === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`chip ${isSelected ? 'is-active' : ''}`}
                  onClick={() => setFilterType(f.id)}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div className="search-input-wrapper academies-search">
            <label htmlFor="academies-search-input" className="visually-hidden">Buscar academia</label>
            <Search className="search-icon" size={18} />
            <input
              id="academies-search-input"
              type="search"
              placeholder="Academia, plataforma o material"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {filteredAcademies.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon"><Search size={24} /></span>
          <p className="empty-state-title">Ninguna academia coincide.</p>
          <p className="empty-state-body">Prueba con otro nombre o vuelve a ver todas.</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => { setSearchTerm(''); setFilterType('all'); }}
          >
            Ver todas
          </button>
        </div>
      ) : (
        <>
          <div className="academies-table-card">
            <table className="master-academies-table">
              <thead>
                <tr>
                  <th scope="col" style={{ width: '56px', textAlign: 'center' }}>#</th>
                  <th scope="col">Academia</th>
                  <th scope="col">Puntaje</th>
                  <th scope="col">Plataforma y material</th>
                  <th scope="col">Precio aproximado</th>
                  <th scope="col"><span className="visually-hidden">Ficha</span></th>
                </tr>
              </thead>
              <tbody>
                {filteredAcademies.map((a) => (
                  <tr
                    key={a.id}
                    tabIndex={0}
                    onClick={() => openAcademy(a)}
                    onKeyDown={(e) => onRowKey(e, a)}
                    aria-label={`Ver la ficha de ${a.name}`}
                  >
                    <td style={{ textAlign: 'center' }}>
                      <span className="rank-number">{a.rank}</span>
                    </td>
                    <td>
                      <div className="academy-cell">
                        <AcademyAvatar academy={a} />
                        <div style={{ minWidth: 0 }}>
                          <strong className="academy-name">{a.name}</strong>
                          <span className="academy-tagline">{a.tagline}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="academy-rating">
                        <Star size={14} fill="var(--warning)" color="var(--warning)" aria-hidden="true" />
                        <strong>{fmt(a.rating)}</strong>
                        <span>/ 10</span>
                      </span>
                      <span className="academy-meter-row">
                        SERUMS <SerumsMeter value={a.serumsFocus} />
                      </span>
                    </td>
                    <td>
                      <span className="academy-platform">{a.platformType}</span>
                      <span className="academy-materials">{a.materials}</span>
                    </td>
                    <td>
                      <span className="academy-price">{a.priceRange}</span>
                      <TierPill tier={a.priceTier} />
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <span className="academy-open" aria-hidden="true">
                        Ficha <ChevronRight size={16} />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="academy-cards">
            {filteredAcademies.map((a) => (
              <button key={a.id} type="button" className="academy-card" onClick={() => openAcademy(a)}>
                <span className="academy-card-head">
                  <span className="rank-number">{a.rank}</span>
                  <AcademyAvatar academy={a} />
                  <span style={{ minWidth: 0, flex: 1 }}>
                    <strong className="academy-name">{a.name}</strong>
                    <span className="academy-rating">
                      <Star size={13} fill="var(--warning)" color="var(--warning)" aria-hidden="true" />
                      <strong>{fmt(a.rating)}</strong>
                      <span>/ 10 · SERUMS {fmt(a.serumsFocus)}</span>
                    </span>
                  </span>
                  <ChevronRight size={18} color="var(--text-muted)" aria-hidden="true" />
                </span>
                <span className="academy-card-tagline">{a.tagline}</span>
                <span className="academy-card-foot">
                  <span className="academy-price">{a.priceRange}</span>
                  <TierPill tier={a.priceTier} />
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      <section className="panel-card academies-guide" aria-labelledby="academies-guide-title">
        <h2 id="academies-guide-title" className="analytics-title">Cómo organizar tu preparación</h2>
        <ol className="tips-list">
          {SERUMS_STRATEGY_TIPS.map((tip, idx) => (
            <li key={tip.title} className="tip-item">
              <span className="step-dot" aria-hidden="true">{idx + 1}</span>
              <div>
                <h3 className="tip-title">{cleanTipTitle(tip.title)}</h3>
                <p className="tip-desc">{tip.desc}</p>
              </div>
            </li>
          ))}
        </ol>

        <h3 className="section-label" style={{ marginTop: '1.75rem' }}>Fuentes oficiales y gratuitas</h3>
        <div className="resource-grid">
          {OFFICIAL_RESOURCES.map((res) => (
            <a key={res.url} href={res.url} target="_blank" rel="noopener noreferrer" className="resource-link">
              <span className="resource-link-name">
                {res.name}
                <ExternalLink size={14} aria-hidden="true" />
              </span>
              <span className="resource-link-desc">{res.desc}</span>
            </a>
          ))}
        </div>
      </section>

      {selectedAcademy && (
        <div className="modal-backdrop" onClick={() => setSelectedAcademy(null)}>
          <div
            className="modal-content academy-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="academy-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="academy-modal-head">
              <AcademyAvatar academy={selectedAcademy} size={48} />
              <div style={{ minWidth: 0, flex: 1 }}>
                <h2 id="academy-modal-title" className="academy-modal-title">{selectedAcademy.name}</h2>
                <p className="academy-modal-tagline">{selectedAcademy.tagline}</p>
              </div>
              <button
                type="button"
                className="tool-icon-btn"
                onClick={() => setSelectedAcademy(null)}
                aria-label="Cerrar"
                title="Cerrar (Esc)"
              >
                <X size={18} />
              </button>
            </div>

            <div className="academy-scores">
              <div className="stat-box">
                <div className="stat-box-lbl" style={{ marginTop: 0 }}>SERUMS</div>
                <div className="stat-box-val" style={{ fontSize: '1.5rem' }}>{fmt(selectedAcademy.serumsFocus)}</div>
              </div>
              <div className="stat-box">
                <div className="stat-box-lbl" style={{ marginTop: 0 }}>Residentado</div>
                <div className="stat-box-val" style={{ fontSize: '1.5rem' }}>{fmt(selectedAcademy.residentadoFocus)}</div>
              </div>
              <div className="stat-box">
                <div className="stat-box-lbl" style={{ marginTop: 0 }}>ENAM</div>
                <div className="stat-box-val" style={{ fontSize: '1.5rem' }}>{fmt(selectedAcademy.enamFocus)}</div>
              </div>
            </div>

            {selectedAcademy.bestFor && (
              <p className="academy-bestfor">
                <strong>Ideal para:</strong> {selectedAcademy.bestFor}
              </p>
            )}

            <h3 className="section-label">Metodología y plataforma</h3>
            <ul className="academy-list">
              {selectedAcademy.keyFeatures.map((kf) => (
                <li key={kf}>{kf}</li>
              ))}
            </ul>

            <div className="academy-proscons">
              <div className="academy-pros">
                <h3 className="feedback-title" style={{ color: 'var(--success)' }}>
                  <CheckCircle2 size={15} />
                  <span>A favor</span>
                </h3>
                <ul className="academy-list">
                  {selectedAcademy.pros.map((p) => <li key={p}>{p}</li>)}
                </ul>
              </div>
              <div className="academy-cons">
                <h3 className="feedback-title" style={{ color: 'var(--warning)' }}>
                  <AlertCircle size={15} />
                  <span>A considerar</span>
                </h3>
                <ul className="academy-list">
                  {selectedAcademy.cons.map((c) => <li key={c}>{c}</li>)}
                </ul>
              </div>
            </div>

            <div className="academy-modal-foot">
              <div>
                <span className="academy-foot-label">Precio aproximado</span>
                <span className="academy-price">{selectedAcademy.priceRange}</span>
              </div>
              <a
                href={selectedAcademy.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <span>Ir a su web</span>
                <ExternalLink size={15} />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AcademiesRanking;
