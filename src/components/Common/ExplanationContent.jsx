import React from 'react';

function parseExplanationSections(value) {
  const text = String(value || '').replace(/\r\n?/g, '\n').trim();
  if (!text) return [];

  const headingPattern = /(?:^|\n)[ \t]*\*{0,2}(JUSTIFICACI[ÓO]N(?:[ \t]+DE[ \t]+LA[ \t]+RESPUESTA[ \t]+CORRECTA)?|POR[ \t]+QU[ÉE][ \t]+ES[ \t]+CORRECTA|DESCARTE[ \t]+DE[ \t]+DISTRACTORES|AN[ÁA]LISIS[ \t]+DE[ \t]+DISTRACTORES|POR[ \t]+QU[ÉE][ \t]+LAS[ \t]+OTRAS[ \t]+NO|PERLA)\*{0,2}[ \t]*:[ \t]*\*{0,2}[ \t]*/gi;
  const matches = [...text.matchAll(headingPattern)];
  if (matches.length === 0) return [{ kind: 'prose', title: '', body: text }];

  const sections = [];
  const intro = text.slice(0, matches[0].index).trim();
  if (intro) sections.push({ kind: 'prose', title: '', body: intro });

  matches.forEach((match, index) => {
    const heading = match[1].toLocaleUpperCase('es-PE');
    let kind = 'distractors';
    let title = 'Por qué las otras opciones no aplican';
    if (heading.startsWith('JUSTIFICACI') || heading.includes('ES CORRECTA')) {
      kind = 'rationale';
      title = 'Por qué esta respuesta es correcta';
    } else if (heading.startsWith('PERLA')) {
      kind = 'pearl';
      title = 'Perla para el examen';
    }
    const nextMatch = matches[index + 1];
    const bodyStart = match.index + match[0].length;
    const body = text.slice(bodyStart, nextMatch ? nextMatch.index : text.length).trim();

    if (!body) return;
    sections.push({ kind, title, body });
  });

  return sections.length ? sections : [{ kind: 'prose', title: '', body: text }];
}

function parseDistractorItems(value) {
  const lines = String(value || '').split('\n').map((line) => line.trim()).filter(Boolean);
  const optionRe = /^(?:[-*•]\s*)?(?:Opci[oó]n\s+|Alternativa\s+)?([A-D])(?:\s*[:.)–-]\s*)(.*)$/i;
  if (!lines.some((line) => optionRe.test(line))) return [];

  const items = [];
  let current = null;
  for (const line of lines) {
    const match = line.match(optionRe);
    if (match) {
      if (current) items.push(current);
      current = { letter: match[1].toUpperCase(), text: match[2].trim() };
    } else if (current) {
      current.text = `${current.text} ${line.replace(/^[-*•]\s*/, '')}`.trim();
    } else {
      return [];
    }
  }
  if (current) items.push(current);
  return items;
}

export function ExplanationContent({ text }) {
  const sections = parseExplanationSections(text);
  if (sections.length === 0) return null;
  if (sections.length === 1 && sections[0].kind === 'prose') {
    return <div className="feedback-body">{sections[0].body}</div>;
  }

  return (
    <div className="clinical-explanation">
      {sections.map((section, index) => {
        const distractors = section.kind === 'distractors' ? parseDistractorItems(section.body) : [];
        return (
          <section key={`${section.kind}-${index}`} className={`clinical-explanation-section is-${section.kind}`}>
            {section.title && <h4 className="clinical-explanation-title">{section.title}</h4>}
            {distractors.length > 0 ? (
              <ul className="clinical-distractor-list">
                {distractors.map((item) => (
                  <li key={item.letter}>
                    <span className="clinical-option-letter">{item.letter}</span>
                    <p>{item.text}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="clinical-explanation-copy">{section.body}</p>
            )}
          </section>
        );
      })}
    </div>
  );
}
