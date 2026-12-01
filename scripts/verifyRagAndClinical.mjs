import assert from 'node:assert/strict';
import fs from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (
      (specifier.startsWith('./') || specifier.startsWith('../')) &&
      !path.extname(specifier) &&
      context.parentURL?.startsWith('file://')
    ) {
      const candidateUrl = new URL(`${specifier}.js`, context.parentURL);
      if (fs.existsSync(fileURLToPath(candidateUrl))) {
        return nextResolve(`${specifier}.js`, context);
      }
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.endsWith('.json') && url.startsWith('file://')) {
      const jsonSource = fs.readFileSync(fileURLToPath(new URL(url)), 'utf8');
      return {
        format: 'module',
        shortCircuit: true,
        source: `export default ${jsonSource};`,
      };
    }
    return nextLoad(url, context);
  },
});

const aiServiceMod = await import(pathToFileURL(path.join(ROOT_DIR, 'src/services/aiService.js')).href);
const normasClaveMod = await import(pathToFileURL(path.join(ROOT_DIR, 'src/data/normasClave.js')).href);
const refSourcesMod = await import(pathToFileURL(path.join(ROOT_DIR, 'src/data/referenceSources.js')).href);
const questionsMod = await import(pathToFileURL(path.join(ROOT_DIR, 'src/data/questionsData.js')).href);

const {
  OFFICIAL_DOCUMENTS,
  parseOfficialSourcesText,
  rankOfficialPagesFromPool,
  buildGenerationPromptBundle,
  parseResilientAiJson,
  hasOverlappingOptions,
  optionsLeakRationale,
  explanationDiscardsAnswer,
  explanationHasCitationIssue,
  moveAnswerToRandomLetter,
} = aiServiceMod;
const { NORM_TOPICS, findNormTopic, buildNormContext } = normasClaveMod;
const { REFERENCE_SOURCES, getReferenceSources } = refSourcesMod;
const { QUESTIONS_DATA } = questionsMod;

function countTrailingWhitespaceLines(text) {
  return text
    .split(/\r?\n/)
    .reduce((acc, line, index) => (/[ \t]+$/.test(line) ? [...acc, index + 1] : acc), []);
}

function run() {
  const results = [];
  const check = (name, fn) => {
    fn();
    results.push(`PASS: ${name}`);
  };

  const sourcesTxtPath = path.join(ROOT_DIR, 'public/normas/minsa_sources.txt');
  const fuentesMdPath = path.join(ROOT_DIR, 'normas_tecnicas/FUENTES.md');
  const officialDir = path.join(ROOT_DIR, 'normas_tecnicas/oficiales');

  const rawSourcesText = fs.readFileSync(sourcesTxtPath, 'utf8');
  const fuentesMdText = fs.readFileSync(fuentesMdPath, 'utf8');
  const parsedPages = parseOfficialSourcesText(rawSourcesText);

  check('Files exist without trailing whitespace or empty OCR placeholders', () => {
    assert.equal(countTrailingWhitespaceLines(rawSourcesText).length, 0, 'minsa_sources.txt has trailing whitespace');
    assert.equal(countTrailingWhitespaceLines(fuentesMdText).length, 0, 'FUENTES.md has trailing whitespace');
    assert.equal(
      rawSourcesText.includes('[Página sin texto reconocible]'),
      false,
      'minsa_sources.txt contains empty placeholder marker',
    );
  });

  check('All 15 OFFICIAL_DOCUMENTS PDFs exist, parse into pages, and are registered', () => {
    const docEntries = Object.entries(OFFICIAL_DOCUMENTS);
    assert.equal(docEntries.length, 15, `Expected 15 OFFICIAL_DOCUMENTS, got ${docEntries.length}`);

    const refById = new Map(REFERENCE_SOURCES.map((source) => [source.id, source]));
    const parsedSourceIds = new Set(parsedPages.map((p) => p.sourceId));
    for (const [filename, sourceId] of docEntries) {
      const pdfPath = path.join(officialDir, filename);
      assert.equal(fs.existsSync(pdfPath), true, `Missing official PDF: ${filename}`);
      assert.equal(parsedSourceIds.has(sourceId), true, `Missing parsed pages for sourceId=${sourceId}`);
      assert.ok(refById.has(sourceId), `Missing REFERENCE_SOURCES entry for ${sourceId}`);
      assert.equal(fuentesMdText.includes(filename), true, `FUENTES.md does not list ${filename}`);
    }

    assert.equal(parsedPages.length > 500, true, `Unexpectedly low page count: ${parsedPages.length}`);
  });

  check('Garbled/blank/annex excluded pages stay out of minsa_sources.txt', () => {
    const hasPage = (sourceId, page) => parsedPages.some((p) => p.sourceId === sourceId && p.page === page);
    for (const p of [7, 12, 13, 17, 20, 22]) {
      assert.equal(hasPage('nts213', p), false, `Garbled nts213 p.${p} should be excluded`);
    }
    assert.equal(hasPage('nts213_rm429', 9), false, 'Garbled nts213_rm429 p.9 should be excluded');
    for (const p of [92, 95, 103]) {
      assert.equal(hasPage('nts221', p), false, `Blank nts221 p.${p} should be excluded`);
    }
    assert.equal(hasPage('gt006_hta', 319), false, 'gt006_hta annex p.319+ should be excluded');
    assert.equal(hasPage('gpc_dm2_2015', 60), false, 'gpc_dm2_2015 bibliography p.60+ should be excluded');
  });

  check('findNormTopic routes HTA, DM2, HTA+DM2, pregnancy exclusions, VRS, TB, Anemia, Dengue correctly', () => {
    const htaDm2 = findNormTopic('Paciente adulto con hipertensión arterial y diabetes mellitus tipo 2');
    assert.equal(htaDm2?.id, 'hta_dm2');

    const hta = findNormTopic('Tratamiento antihipertensivo en adulto de 52 años según GT 006');
    assert.equal(hta?.id, 'hta');

    const dm2 = findNormTopic('Escalamiento de metformina y gliclazida en diabetes mellitus tipo 2');
    assert.equal(dm2?.id, 'dm2');

    const pregHta = findNormTopic('Hipertensión arterial en gestante de 32 semanas con proteinuria');
    assert.equal(pregHta?.id, 'salud_materna');

    const pregDm = findNormTopic('Tamizaje y manejo de diabetes gestacional en segundo trimestre');
    assert.equal(pregDm?.id, 'salud_materna');

    const vrs = findNormTopic('Vacunación VRS en gestantes de 32 a 36 semanas según NTS 246');
    assert.equal(vrs?.id, 'inmunizaciones');

    const tb = findNormTopic('Esquema TB sensible 2HREZ 4HR diario en establecimiento de salud');
    assert.equal(tb?.id, 'tuberculosis');

    const anemia = findNormTopic('Corrección de hemoglobina por altitud en anemia infantil RM 429');
    assert.equal(anemia?.id, 'anemia');

    const dengue = findNormTopic('Dengue con signos de alarma y rehidratación parenteral');
    assert.equal(dengue?.id, 'dengue_clinico');

    const topicById = new Map(NORM_TOPICS.map((t) => [t.id, t]));
    for (const topic of ['hta_dm2', 'hta', 'dm2', 'inmunizaciones', 'tuberculosis', 'anemia', 'salud_materna', 'dengue_clinico', 'dengue_vectorial']) {
      assert.ok(topicById.get(topic), `Missing NORM_TOPICS entry ${topic}`);
      assert.equal(buildNormContext(topicById.get(topic)).length > 50, true, `Empty buildNormContext for ${topic}`);
    }
  });

  check('rankOfficialPagesFromPool enforces strict sourceIds isolation (0 topic leakage)', () => {
    const scenarios = [
      {
        query: 'paciente con HTA y DM2 toma ácido acetilsalicílico y enalapril',
        expectedTopic: 'hta_dm2',
        forbiddenSources: ['nts198', 'nts105', 'nts105_rm686'],
      },
      {
        query: 'monoterapia IECA o terapia combinada GT 006 hipertensión arterial',
        expectedTopic: 'hta',
        expectedAnySource: ['gt006_hta', 'hearts_hta'],
        forbiddenSources: ['nts198', 'nts105', 'nts105_rm686'],
      },
      {
        query: 'escalamiento metformina gliclazida HEARTS diabetes mellitus tipo 2',
        expectedTopic: 'dm2',
        expectedAnySource: ['hearts_dm2', 'gpc_dm2_2015'],
        forbiddenSources: ['nts198', 'nts105', 'nts105_rm686'],
      },
      {
        query: 'vacuna VRS gestantes NTS 246 esquema nacional inmunizaciones',
        expectedTopic: 'inmunizaciones',
        expectedAnySource: ['nts246', 'nts246_p2', 'nts242'],
        forbiddenSources: ['nts198', 'gt006_hta'],
      },
      {
        query: 'esquema TB sensible 2HREZ 4HR diario dosis primera línea',
        expectedTopic: 'tuberculosis',
        expectedAnySource: ['nts221'],
        forbiddenSources: ['nts198', 'nts105'],
      },
      {
        query: 'anemia ajuste hemoglobina altitud RM 429 suplementación hierro',
        expectedTopic: 'anemia',
        expectedAnySource: ['nts213', 'nts213_rm429'],
        forbiddenSources: ['nts198', 'gt006_hta'],
      },
    ];

    for (const s of scenarios) {
      const topicDef = findNormTopic(s.query);
      assert.equal(topicDef?.id, s.expectedTopic, `Unexpected topic for query "${s.query}": ${topicDef?.id}`);
      const ranked = rankOfficialPagesFromPool(parsedPages, s.query, topicDef, 4);
      assert.equal(ranked.length > 0, true, `No pages retrieved for "${s.query}"`);

      for (const hit of ranked) {
        assert.equal(
          topicDef.sourceIds.includes(hit.sourceId),
          true,
          `Leaked sourceId=${hit.sourceId} for topic=${topicDef.id}`,
        );
        assert.equal(
          s.forbiddenSources.includes(hit.sourceId),
          false,
          `Forbidden sourceId=${hit.sourceId} retrieved for "${s.query}"`,
        );
        assert.equal(typeof hit.snippet === 'string' && hit.snippet.length > 40, true, 'Missing snippet');
        assert.equal(Number.isInteger(hit.page) && hit.page > 0, true, 'Invalid page number');
      }

      if (s.expectedAnySource) {
        assert.equal(
          ranked.some((hit) => s.expectedAnySource.includes(hit.sourceId)),
          true,
          `Expected one of ${s.expectedAnySource.join(', ')} for "${s.query}", got ${ranked.map((r) => r.sourceId).join(', ')}`,
        );
      }
    }
  });

  check('rankOfficialPagesFromPool uses whole-token matching (pa != para, tb != establecimiento)', () => {
    const syntheticPages = parseOfficialSourcesText(
      [
        '# Fuente: GT_006_INS_CETS_HTA_2026.pdf',
        '## Página 10',
        'Recomendaciones generales para el establecimiento de zonas rurales y registro.',
        '## Página 11',
        'La PA sistólica y diastólica elevada requiere control periódico de PA.',
        '# Fuente: NTS_221_Tuberculosis_RM894_2024.pdf',
        '## Página 12',
        'Todo establecimiento organiza su archivo interno para usuarios locales.',
        '## Página 13',
        'El paciente con TB pulmonar sensible recibe esquema TB de primera línea.',
      ].join('\n'),
    );

    const topicById = new Map(NORM_TOPICS.map((t) => [t.id, t]));
    const htaPages = rankOfficialPagesFromPool(syntheticPages, 'PA', topicById.get('hta'), 4);
    assert.equal(htaPages.length, 1, `Expected only exact token PA page, got pages ${htaPages.map((p) => p.page)}`);
    assert.equal(htaPages[0].page, 11);

    const tbPages = rankOfficialPagesFromPool(syntheticPages, 'TB', topicById.get('tuberculosis'), 4);
    assert.equal(tbPages.length, 1, `Expected only exact token TB page, got pages ${tbPages.map((p) => p.page)}`);
    assert.equal(tbPages[0].page, 13);
  });

  check('500-question official bank audit & hasOverlappingOptions invariants', () => {
    assert.equal(QUESTIONS_DATA.length, 500, `Expected 500 questions, found ${QUESTIONS_DATA.length}`);
    const byExam = QUESTIONS_DATA.reduce((acc, q) => {
      acc[q.year] = (acc[q.year] || 0) + 1;
      return acc;
    }, {});
    for (const exam of ['2026-II', '2026-I', '2025-II', '2025-I', '2024-II']) {
      assert.equal(byExam[exam], 100, `Expected 100 questions for ${exam}, got ${byExam[exam]}`);
    }

    const flaggedIds = QUESTIONS_DATA.filter((q) => hasOverlappingOptions(q.options)).map((q) => q.id);
    assert.deepEqual(flaggedIds, ['2026-I-M-55', '2024-II-MI-79']);

    assert.equal(
      hasOverlappingOptions({
        A: 'Administrar enalapril vía oral',
        B: 'Administrar enalapril vía oral y referir',
        C: 'Indicar dieta hiposódica estricta',
        D: 'Solicitar electrocardiograma basal',
      }),
      true,
    );
    assert.equal(
      hasOverlappingOptions({
        A: 'Iniciar metformina en monoterapia',
        B: 'No iniciar metformina en monoterapia',
        C: 'Iniciar insulina NPH nocturna',
        D: 'Referir a endocrinología clínica',
      }),
      false,
    );
    assert.equal(
      hasOverlappingOptions({
        A: '10 mg',
        B: '20 mg',
        C: '40 mg',
        D: '80 mg',
      }),
      false,
    );
  });

  check('Option leak, explanation coherence, answer shuffling, JSON parsing & reference matching', () => {
    assert.equal(
      optionsLeakRationale({
        A: 'Enalapril (correcto porque reduce la proteinuria)',
        B: 'Losartán',
        C: 'Amlodipino',
        D: 'Hidroclorotiazida',
      }),
      true,
    );
    assert.equal(
      optionsLeakRationale({
        A: 'Enalapril 10 mg vía oral',
        B: 'Losartán 50 mg vía oral',
        C: 'Amlodipino 5 mg vía oral',
        D: 'Hidroclorotiazida 25 mg vía oral',
      }),
      false,
    );

    assert.equal(
      explanationDiscardsAnswer({
        correctAnswer: 'A',
        explanation: 'La opción correcta es B según la guía.\nDESCARTE DE DISTRACTORES:\n- Opción A: no corresponde.',
      }),
      true,
    );
    assert.equal(
      explanationDiscardsAnswer({
        correctAnswer: 'A',
        explanation: 'La opción correcta es A porque la guía GT 006 recomienda iniciar tratamiento antihipertensivo.',
      }),
      false,
    );

    const moved = moveAnswerToRandomLetter(
      {
        question: '¿Cuál es el medicamento inicial recomendado?',
        options: {
          A: 'Metformina 500 mg al día',
          B: 'Insulina glargina',
          C: 'Glibenclamida en adulto mayor frágil',
          D: 'No requiere tratamiento',
        },
        correctAnswer: 'A',
        explanation: 'La opción correcta es A porque HEARTS DM2 indica metformina 500 mg como primer escalón.',
      },
      'C',
    );
    assert.equal(moved.correctAnswer, 'C');
    assert.equal(moved.options.C, 'Metformina 500 mg al día');
    assert.equal(moved.explanation.includes('opción correcta es C'), true);
    assert.equal(explanationDiscardsAnswer(moved), false);

    const skippedDueToLooseLetter = moveAnswerToRandomLetter(
      {
        question: '¿Cuál vacuna corresponde al recién nacido?',
        options: {
          A: 'Hepatitis B dentro de las primeras 12 horas',
          B: 'SPR al nacimiento',
          C: 'VPH al nacimiento',
          D: 'AMA al nacimiento',
        },
        correctAnswer: 'A',
        explanation: 'La vacuna contra hepatitis B debe aplicarse idealmente antes de las 12 horas.',
      },
      'D',
    );
    assert.equal(skippedDueToLooseLetter.correctAnswer, 'A');

    const sampleJson = parseResilientAiJson(
      '```json\n{"question":"Pregunta de prueba clínica","options":{"A":"Opción 1","B":"Opción 2","C":"Opción 3","D":"Opción 4"},"correctAnswer":"B","explanation":"La opción correcta es B."}\n```',
      'medicina_interna',
    );
    assert.equal(sampleJson?.question, 'Pregunta de prueba clínica');
    assert.equal(sampleJson?.correctAnswer, 'B');
    assert.equal(sampleJson?.category, 'medicina_interna');

    assert.deepEqual(getReferenceSources(''), []);
    assert.deepEqual(getReferenceSources('Sin fuente oficial recuperada en este banco local'), []);
    const allMatched = getReferenceSources('', Object.values(OFFICIAL_DOCUMENTS));
    assert.equal(allMatched.length, 15, `Expected 15 matched sources, got ${allMatched.length}`);
  });

  check('Multi-career RAG retrieval, serverless prompt budgets, and citation guardrails', () => {
    const cases = [
      { careerId: 'medicina', topic: 'paciente con HTA y DM2 toma ácido acetilsalicílico y enalapril', expectPages: true },
      { careerId: 'medicina', topic: 'monoterapia IECA o terapia combinada GT 006 hipertensión arterial', expectPages: true },
      { careerId: 'medicina', topic: 'escalamiento metformina gliclazida HEARTS diabetes mellitus tipo 2', expectPages: true },
      { careerId: 'medicina', topic: 'apendicitis aguda perforada manejo quirúrgico', expectPages: false },
      { careerId: 'enfermeria', topic: 'Vacuna VRS en gestantes y esquema NTS 246', expectPages: true, expectedTopic: 'inmunizaciones' },
      { careerId: 'enfermeria', topic: 'Cadena de frío +2 a +8 grados NTS 242', expectPages: true, expectedTopic: 'inmunizaciones' },
      { careerId: 'obstetricia', topic: 'Control prenatal reenfocado y preeclampsia severa', expectPages: true, expectedTopic: 'salud_materna' },
      { careerId: 'nutricion', topic: 'Anemia infantil ajuste hemoglobina altitud RM 429', expectPages: true, expectedTopic: 'anemia' },
      { careerId: 'farmacia', topic: 'Esquema TB sensible 2HREZ 4HR diario NTS 221', expectPages: true, expectedTopic: 'tuberculosis' },
    ];

    for (const c of cases) {
      const bundle = buildGenerationPromptBundle({
        category: 'all',
        difficulty: 'standard',
        topic: c.topic,
        careerId: c.careerId,
        pagesPool: parsedPages,
      });
      assert.equal(
        bundle.systemPrompt.length <= 12000,
        true,
        `systemPrompt exceeded 12000 chars for ${c.careerId}/${c.topic}: ${bundle.systemPrompt.length}`,
      );
      assert.equal(
        bundle.userPrompt.length <= 16000,
        true,
        `userPrompt exceeded 16000 chars for ${c.careerId}/${c.topic}: ${bundle.userPrompt.length}`,
      );
      if (c.expectedTopic) {
        assert.equal(bundle.normTopic?.id, c.expectedTopic, `Unexpected normTopic for ${c.careerId}/${c.topic}`);
      }
      if (c.expectPages) {
        assert.equal(bundle.recoveredPages.length > 0, true, `Expected retrieved PDF pages for ${c.careerId}/${c.topic}`);
        assert.equal(bundle.userPrompt.includes('EXTRACTOS DE DOCUMENTOS OFICIALES MINSA / INS'), true);
      } else {
        for (let trial = 0; trial < 20; trial += 1) {
          const retryBundle = buildGenerationPromptBundle({
            category: 'all',
            difficulty: 'standard',
            topic: c.topic,
            careerId: c.careerId,
            pagesPool: parsedPages,
          });
          assert.equal(retryBundle.normTopic, null, `Unindexed custom topic "${c.topic}" leaked normTopic=${retryBundle.normTopic?.id}`);
          assert.equal(retryBundle.recoveredPages.length, 0, `Expected 0 pages for unindexed topic "${c.topic}"`);
          assert.equal(retryBundle.userPrompt.includes('devuelve "references" vacío ("")'), true);
        }
      }
      if (c.careerId !== 'medicina') {
        assert.equal(bundle.userPrompt.includes('PREGUNTAS OFICIALES DEL TEMA'), false, 'Non-medicine prompt should not inject Medicine exam examples');
      }
    }

    const topicById = new Map(NORM_TOPICS.map((t) => [t.id, t]));
    assert.equal(
      explanationHasCitationIssue({ explanation: 'Según la NTS N.° 999-MINSA/2025 se indica apendicectomía.', pearl: '' }, [], null),
      true,
    );
    assert.equal(
      explanationHasCitationIssue({ explanation: 'En apendicitis aguda perforada corresponde estabilizar y referir para cirugía.', pearl: '' }, [], null),
      false,
    );
    assert.equal(
      explanationHasCitationIssue({ explanation: 'Según la NTS 196 la vacuna se administra a los 12 meses.', pearl: '' }, [{ sourceId: 'nts246', page: 12 }], topicById.get('inmunizaciones')),
      true,
    );
    assert.equal(
      explanationHasCitationIssue({ explanation: 'La NTS 246-2026 reemplazó a la NTS 196 y establece la vacuna VRS en gestantes.', pearl: '' }, [{ sourceId: 'nts246', page: 12 }], topicById.get('inmunizaciones')),
      false,
    );
    assert.equal(
      explanationHasCitationIssue({ explanation: 'El esquema TB sensible es 2HREZ y segunda fase 4H3R3 trisemanal.', pearl: '' }, [{ sourceId: 'nts221', page: 31 }], topicById.get('tuberculosis')),
      true,
    );
    assert.equal(
      explanationHasCitationIssue({ explanation: 'La NTS 221-2024 indica 2(HREZ) diario y 4(HR) diario (ya no se usa 4H3R3).', pearl: '' }, [{ sourceId: 'nts221', page: 31 }], topicById.get('tuberculosis')),
      false,
    );
  });

  for (const line of results) {
    console.log(line);
  }
  console.log(`\nALL ${results.length} CHECKS PASSED.`);
}

run();
