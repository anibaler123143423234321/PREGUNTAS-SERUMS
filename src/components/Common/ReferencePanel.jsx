import React from 'react';
import { AlertCircle, BookOpen, ExternalLink, ShieldCheck } from 'lucide-react';
import { getReferenceSources } from '../../data/referenceSources';

function pageNumbersForSource(sourceId, references, retrievedSources) {
  if (Array.isArray(retrievedSources)) {
    const match = retrievedSources.find((item) => item?.sourceId === sourceId && Array.isArray(item.pages) && item.pages.length);
    if (match) return match.pages;
  }
  const escaped = String(references || '');
  if (!escaped) return [];
  return [];
}

export function ReferencePanel({ references = '', sourceIds = [], retrievedSources = [] }) {
  const sources = getReferenceSources(references, sourceIds);
  const hasRetrievedPages = Array.isArray(retrievedSources) && retrievedSources.length > 0;

  return (
    <div className={`reference-panel ${sources.length ? 'has-verified-source' : 'has-unverified-source'}`}>
      <div className="reference-panel-heading">
        {sources.length ? <ShieldCheck size={17} aria-hidden="true" /> : <AlertCircle size={17} aria-hidden="true" />}
        <div>
          <h4>{sources.length ? 'Fuentes oficiales verificadas' : 'Cita pendiente de verificar'}</h4>
          <p>
            {sources.length
              ? (hasRetrievedPages
                ? 'Documento oficial MINSA / INS y páginas PDF recuperadas para contrastar esta recomendación.'
                : 'Consulta la norma oficial y sus actualizaciones en el portal del MINSA o del INS.')
              : 'No se recuperó una fuente oficial en el índice local; no atribuyas esta recomendación al MINSA sin verificarla.'}
          </p>
        </div>
      </div>

      {references && <p className="reference-claim">Referencia recuperada: {references}</p>}

      {sources.length ? (
        <>
          <ul className="reference-source-list">
            {sources.map((source) => {
              const pages = pageNumbersForSource(source.id, references, retrievedSources);
              const pdfHref = pages.length ? `${source.url}#page=${pages[0]}` : source.url;
              return (
                <li key={source.id}>
                  <a href={pdfHref} target="_blank" rel="noopener noreferrer" className="reference-source-link">
                    <BookOpen size={16} aria-hidden="true" />
                    <span className="reference-source-copy">
                      <strong>{source.title}</strong>
                      <small>
                        {source.citation}
                        {pages.length ? ` · ${pages.length === 1 ? `Pág. PDF ${pages[0]}` : `Págs. PDF ${pages.join(', ')}`}` : ''}
                      </small>
                    </span>
                    <ExternalLink size={15} aria-hidden="true" />
                  </a>
                  {source.sectionLabel && <p className="reference-section-label">Alcance: {source.sectionLabel}</p>}
                  {(source.pageUrl || (source.updates && source.updates.length > 0)) && (
                    <div className="reference-sublinks">
                      {source.pageUrl && (
                        <a href={source.pageUrl} target="_blank" rel="noopener noreferrer" className="reference-update-link">
                          Ficha oficial en gob.pe<ExternalLink size={13} aria-hidden="true" />
                        </a>
                      )}
                      {source.updates?.map((update) => (
                        <a key={update.url} href={update.url} target="_blank" rel="noopener noreferrer" className="reference-update-link">
                          {update.label}<ExternalLink size={13} aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="reference-verification-note">
            {hasRetrievedPages
              ? 'El enlace del PDF abre el documento oficial recuperado para este caso; verifica siempre dosis y criterios completos en la norma.'
              : 'La norma se vincula por tema; contrasta cada afirmación con el texto completo vigente.'}
          </p>
        </>
      ) : (
        <p className="reference-verification-note">
          {references
            ? 'Trátala como una referencia preliminar del modelo; comprueba la norma vigente antes de usarla como respaldo.'
            : 'Sin respaldo documental del MINSA/INS en el índice local para esta respuesta.'}
        </p>
      )}
    </div>
  );
}
