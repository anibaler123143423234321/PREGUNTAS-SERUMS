import React from 'react';
import { AlertCircle, BookOpen, ExternalLink, ShieldCheck } from 'lucide-react';
import { getReferenceSources } from '../../data/referenceSources';

export function ReferencePanel({ references = '', sourceIds = [] }) {
  const sources = getReferenceSources(references, sourceIds);

  return (
    <div className={`reference-panel ${sources.length ? 'has-verified-source' : 'has-unverified-source'}`}>
      <div className="reference-panel-heading">
        {sources.length ? <ShieldCheck size={17} aria-hidden="true" /> : <AlertCircle size={17} aria-hidden="true" />}
        <div>
          <h4>{sources.length ? 'Fuentes oficiales' : 'Cita pendiente de verificar'}</h4>
          <p>{sources.length ? 'Consulta la norma y sus actualizaciones en el portal del MINSA.' : 'La IA no encontró una fuente oficial enlazada para esta explicación.'}</p>
        </div>
      </div>

      {references && <p className="reference-claim">Referencia indicada: {references}</p>}

      {sources.length ? (
        <>
          <ul className="reference-source-list">
            {sources.map((source) => (
              <li key={source.id}>
                <a href={source.url} target="_blank" rel="noopener noreferrer" className="reference-source-link">
                  <BookOpen size={16} aria-hidden="true" />
                  <span className="reference-source-copy">
                    <strong>{source.title}</strong>
                    <small>{source.citation}</small>
                  </span>
                  <ExternalLink size={15} aria-hidden="true" />
                </a>
                {source.sectionLabel && <p className="reference-section-label">Apartados relacionados: {source.sectionLabel}</p>}
                {source.updates?.map((update) => (
                  <a key={update.url} href={update.url} target="_blank" rel="noopener noreferrer" className="reference-update-link">
                    {update.label}<ExternalLink size={13} aria-hidden="true" />
                  </a>
                ))}
              </li>
            ))}
          </ul>
          <p className="reference-verification-note">La norma se vincula por tema; la aplicación no coteja automáticamente cada afirmación con el PDF completo.</p>
        </>
      ) : (
        <p className="reference-verification-note">
          {references ? 'Trátala como una sugerencia del modelo; comprueba la norma vigente antes de usarla como respaldo.' : 'Esta respuesta no incluye una referencia normativa verificable.'}
        </p>
      )}
    </div>
  );
}
