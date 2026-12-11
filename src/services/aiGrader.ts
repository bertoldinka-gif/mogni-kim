export type AiExamType =
  | 'OGE_SUMMARY'
  | 'OGE_ESSAY'
  | 'EGE_ESSAY'
  | 'FINAL_ESSAY';

export interface AiGradingPayload {
  examType: AiExamType;
  promptText: string;
  sourceText?: string;
  studentText: string;
}

export interface AiCriterionScore {
  code: string;
  title: string;
  score: number;
  maxScore: number;
  comment: string;
  /** Used by pass/fail rubrics such as Итоговое сочинение (FINAL_ESSAY) */
  passed?: boolean;
  statusLabel?: 'Зачёт' | 'Незачёт';
}

export interface AiRequirementCheck {
  code: string;
  title: string;
  passed: boolean;
  statusLabel: 'Зачёт' | 'Незачёт';
  comment: string;
}

export interface AiGradingReport {
  isDemo: boolean;
  totalScore: number;
  maxTotalScore: number;
  verdictLabel: string;
  isPassFail?: boolean;
  overallPassed?: boolean;
  requirements?: AiRequirementCheck[];
  rubricNote?: string;
  criteria: AiCriterionScore[];
  strengths: string[];
  improvements: string[];
}

/**
 * URL серверного прокси для YandexGPT (Алиса) или GigaChat API.
 * Пока пусто — используется встроенная демонстрационная проверка по критериям ФИПИ.
 */
export const AI_PROXY_ENDPOINT = 'https://functions.yandexcloud.net/d4en8rcrdg6rcoajhu0o';

export function countEssayWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed
    .split(/\s+/)
    .filter((token) => /[а-яА-ЯёЁa-zA-Z0-9]/.test(token)).length;
}

const FORBIDDEN_POP_CULTURE_REGEX =
  /(комикс|аниме|манг[аеуи]|фанфик|видеоигр|компьютерн\w+\s+игр)/i;

const EXAM_TITLES: Record<AiExamType, string> = {
  OGE_SUMMARY: 'ОГЭ · Сжатое изложение (Задание 1, макс. 6 баллов)',
  OGE_ESSAY: 'ОГЭ · Сочинение-рассуждение (Задание 13.1 / 13.2 / 13.3, макс. 8 баллов)',
  EGE_ESSAY: 'ЕГЭ · Сочинение (Задание 27, макс. 22 первичных балла)',
  FINAL_ESSAY: 'Итоговое сочинение (11 класс · Допуск, система «Зачёт / Незачёт»)',
};

const MIN_WORDS_BY_EXAM: Record<AiExamType, number> = {
  OGE_SUMMARY: 70,
  OGE_ESSAY: 70,
  EGE_ESSAY: 150,
  FINAL_ESSAY: 250,
};

export function getOfficialRubricInstructions(examType: AiExamType): string {
  switch (examType) {
    case 'OGE_SUMMARY':
      return [
        'ОФИЦИАЛЬНЫЕ КРИТЕРИИ ФИПИ ДЛЯ СЖАТОГО ИЗЛОЖЕНИЯ ОГЭ (МАКС. 6 БАЛЛОВ по ИК1–ИК3):',
        '- Порог объёма: строго не менее 70 слов. Если в работе менее 70 слов, выставляется 0 баллов по всем критериям ИК1–ИК3.',
        '- ИК1 (Содержание изложения, 0–2 балла): все 3 микротемы исходного текста переданы точно и без искажений.',
        '- ИК2 (Сжатие исходного текста, 0–2 балла): применены приёмы сжатия (исключение, обобщение, упрощение) во всех 3 микротемах.',
        '- ИК3 (Логичность речи и абзацное членение, 0–2 балла): отсутствуют логические ошибки, текст верно разделён на 3 абзаца.',
        '- Примечание: практическая грамотность (ГК1–ГК4) и фактическая точность (ФК1) оцениваются отдельно по сумме изложения и сочинения; при проверке обязательно отметь все орфографические, пунктуационные, грамматические, речевые и фактические ошибки.',
      ].join('\n');

    case 'OGE_ESSAY':
      return [
        'ОФИЦИАЛЬНЫЕ КРИТЕРИИ ФИПИ ДЛЯ СОЧИНЕНИЯ ОГЭ 13.1 / 13.2 / 13.3 (МАКС. 8 БАЛЛОВ по К1–К4):',
        '- Порог объёма: строго не менее 70 слов. Если в работе менее 70 слов, выставляется 0 баллов по всем критериям К1–К4.',
        '- К1 (Наличие обоснованного ответа на поставленный вопрос, 0–1 балл): сформулирован ясный ответ / тезис (или толкование) без фактических ошибок.',
        '- К2 (Наличие примеров-аргументов, 0–4 балла): СТРОГО ДВА (2) различных примера-аргумента из ПРОЧИТАННОГО ИСХОДНОГО ТЕКСТА с пояснением значения/роли каждого примера (жизненный опыт вместо второго текстового примера не засчитывается!).',
        '- К3 (Смысловая цельность, речевая связность и последовательность, 0–2 балла): отсутствие логических нарушений и нарушений абзацного членения.',
        '- К4 (Композиционная стройность, 0–1 балл): завершённость и последовательность вступления, основной части и вывода.',
        '- Примечание: ошибки грамотности (ГК1–ГК4) и фактической точности (ФК1) проверь отдельно и выпиши с исправлениями.',
      ].join('\n');

    case 'EGE_ESSAY':
      return [
        'ОФИЦИАЛЬНЫЕ КРИТЕРИИ ФИПИ ДЛЯ СОЧИНЕНИЯ ЕГЭ — ЗАДАНИЕ 27 (МАКС. 22 ПЕРВИЧНЫХ БАЛЛА по К1–К10):',
        '- Жёсткий порог объёма: строго не менее 150 слов. Если в работе менее 150 слов, выставляется 0 баллов по ВСЕМ критериям К1–К10.',
        '- К1 (Отражение позиции автора по указанной проблеме, 0–1 балл): проблема уже сформулирована в задании; если К1 = 0, то критерии К2 и К3 автоматически обнуляются (0 баллов).',
        '- К2 (Комментарий к позиции автора, 0–3 балла): 2 примера-иллюстрации из текста + пояснение к каждому + указание смысловой связи между ними и её анализ.',
        '- К3 (Собственное отношение к позиции автора, 0–2 балла): чётко сформулированная позиция + обоснование убедительным аргументом. Примеры из комиксов, аниме, манги, фанфиков и видеоигр ЗАПРЕЩЕНЫ и не засчитываются.',
        '- К4 (Фактическая точность речи, 0–1 балл): отсутствие фактических ошибок в изложении материала и фоновых знаний.',
        '- К5 (Логичность речи, 0–2 балла): связность, последовательность рассуждения, корректное абзацное членение.',
        '- К6 (Соблюдение этических норм, 0–1 балл): отсутствие речевой агрессии и этических нарушений.',
        '- К7 (Орфографические нормы, 0–3 балла).',
        '- К8 (Пунктуационные нормы, 0–3 балла).',
        '- К9 (Грамматические нормы, 0–2 балла).',
        '- К10 (Речевые нормы, 0–2 балла).',
      ].join('\n');

    case 'FINAL_ESSAY':
      return [
        'ОФИЦИАЛЬНЫЕ КРИТЕРИИ ФИПИ ДЛЯ ИТОГОВОГО СОЧИНЕНИЯ 11 КЛАССА (СИСТЕМА «ЗАЧЁТ / НЕЗАЧЁТ»):',
        '- Требование № 1 (Объём): строго не менее 250 слов (рекомендуется от 350 слов). Если менее 250 слов — автоматический «НЕЗАЧЁТ» за всю работу.',
        '- Требование № 2 (Самостоятельность написания): работа должна быть написана самостоятельно, без списывания и плагиата.',
        '- К1 — Соответствие теме (ОБЯЗАТЕЛЬНЫЙ): «Зачёт» / «Незачёт».',
        '- К2 — Аргументация. Привлечение литературного материала (ОБЯЗАТЕЛЬНЫЙ): «Зачёт» / «Незачёт» (не менее 1 опубликованного литературного произведения с анализом, а не пересказом; комиксы, аниме, манга и фанфики НЕ принимаются).',
        '- К3 — Композиция и логика рассуждения: «Зачёт» / «Незачёт».',
        '- К4 — Качество письменной речи: «Зачёт» / «Незачёт».',
        '- К5 — Грамотность: «Зачёт» / «Незачёт» («Незачёт» выставляется, если в сумме более 5 орфографических, пунктуационных и грамматических ошибок на 100 слов).',
        '- ИТОГОВЫЙ «ЗАЧЁТ» выставляется только при выполнении Требований № 1 и № 2, получении «Зачёт» по К1 и К2, а также «Зачёт» хотя бы по одному из критериев К3–К5.',
      ].join('\n');
  }
}

export function buildExternalAiPrompt(payload: AiGradingPayload): string {
  const words = countEssayWords(payload.studentText);
  const minWords = MIN_WORDS_BY_EXAM[payload.examType];

  const lines = [
    `Проверь, пожалуйста, мою письменную работу по русскому языку (${EXAM_TITLES[payload.examType]}) строго по актуальным критериям ФИПИ.`,
    '',
    `ЗАДАНИЕ: ${payload.promptText}`,
  ];

  if (payload.sourceText) {
    lines.push('', 'ИСХОДНЫЙ ТЕКСТ:', payload.sourceText);
  }

  lines.push(
    '',
    `МОЯ РАБОТА (${words} слов; минимальный порог: ${minWords} слов):`,
    payload.studentText.trim() || '[Черновик ещё не заполнен]',
    '',
    getOfficialRubricInstructions(payload.examType),
    '',
    payload.examType === 'FINAL_ESSAY'
      ? 'Выведи вердикт по Требованиям 1 и 2, статус «Зачёт / Незачёт» по каждому критерию К1–К5, итоговый результат («ЗАЧЁТ» или «НЕЗАЧЁТ»), посчитай плотность ошибок на 100 слов, выпиши ошибки с исправлением и дай конкретные советы по доработке.'
      : 'Выведи таблицу баллов по каждому критерию, общий итог, выпиши все орфографические, пунктуационные, грамматические, речевые, логические и фактические ошибки с исправлением и дай конкретные советы по улучшению.'
  );

  return lines.join('\n');
}

function buildDemoReport(payload: AiGradingPayload): AiGradingReport {
  const words = countEssayWords(payload.studentText);
  const hasText = words > 0;
  const paragraphs = payload.studentText
    .trim()
    .split(/\n\s*\n+/)
    .filter((p) => p.trim().length > 0);
  const hasThreeParagraphs = paragraphs.length >= 3;
  const hasForbiddenPopCulture = FORBIDDEN_POP_CULTURE_REGEX.test(
    payload.studentText
  );

  if (payload.examType === 'OGE_SUMMARY') {
    const sufficient = words >= 70;
    const criteria: AiCriterionScore[] = sufficient
      ? [
          {
            code: 'ИК1',
            title: 'Содержание изложения',
            score: 2,
            maxScore: 2,
            comment:
              'Ключевые микротемы переданы последовательно, фактических искажений не выявлено.',
          },
          {
            code: 'ИК2',
            title: 'Сжатие исходного текста',
            score: hasThreeParagraphs ? 2 : 1,
            maxScore: 2,
            comment: hasThreeParagraphs
              ? 'Применены приёмы сжатия (исключение, обобщение, упрощение) во всех трёх микротемах.'
              : 'Приёмы сжатия прослеживаются, однако проверьте наличие сжатия в каждой из 3 микротем.',
          },
          {
            code: 'ИК3',
            title: 'Логичность речи и абзацное членение',
            score: hasThreeParagraphs ? 2 : 1,
            maxScore: 2,
            comment: hasThreeParagraphs
              ? 'Логических нарушений нет, текст корректно разделён на 3 абзаца.'
              : `Выделено абзацев: ${Math.max(1, paragraphs.length)}. Для 3 микротем рекомендуется 3 чётких абзаца.`,
          },
        ]
      : [
          {
            code: 'ИК1',
            title: 'Содержание изложения',
            score: 0,
            maxScore: 2,
            comment: `Порог не пройден: в тексте ${words} сл. при минимуме 70 слов — по правилам ФИПИ выставляется 0 баллов.`,
          },
          {
            code: 'ИК2',
            title: 'Сжатие исходного текста',
            score: 0,
            maxScore: 2,
            comment: 'Объём менее 70 слов автоматически обнуляет баллы по ИК1–ИК3.',
          },
          {
            code: 'ИК3',
            title: 'Логичность речи и абзацное членение',
            score: 0,
            maxScore: 2,
            comment: 'Дополните изложение до 70+ слов и сохраните 3 абзаца.',
          },
        ];

    const total = criteria.reduce((sum, c) => sum + c.score, 0);

    return {
      isDemo: true,
      totalScore: total,
      maxTotalScore: 6,
      verdictLabel: sufficient
        ? `Предварительная оценка: ${total} из 6 (Демо)`
        : '0 баллов: менее 70 слов (Демо)',
      rubricNote:
        'Грамотность (ГК1–ГК4) и фактическая точность (ФК1) оцениваются отдельно по сумме изложения и сочинения.',
      criteria,
      strengths: [
        hasText
          ? `Учтён объём текста: ${words} слов (минимум ФИПИ — 70 слов).`
          : 'Черновик принят к разбору.',
        hasThreeParagraphs
          ? 'Соблюдено трёхчастное абзацное членение по микротемам.'
          : 'Сохранена общая смысловая направленность исходного текста.',
      ],
      improvements: [
        sufficient
          ? 'Проверьте орфографию, пунктуацию и грамматику (отдельные критерии ГК1–ГК4) — запятые на границах придаточных и оборотов.'
          : 'Увеличьте объём сжатого изложения минимум до 70 слов, раскрыв каждую из 3 микротем.',
        'Убедитесь, что при сжатии в каждом абзаце применено исключение, обобщение или упрощение без потери главной мысли.',
      ],
    };
  }

  if (payload.examType === 'OGE_ESSAY') {
    const sufficient = words >= 70;
    const criteria: AiCriterionScore[] = sufficient
      ? [
          {
            code: 'К1',
            title: 'Обоснованный ответ на вопрос',
            score: 1,
            maxScore: 1,
            comment:
              'Сформулирован обоснованный ответ на поставленный вопрос без смысловых искажений.',
          },
          {
            code: 'К2',
            title: 'Два примера-аргумента из текста',
            score: words >= 100 ? 3 : 2,
            maxScore: 4,
            comment:
              words >= 100
                ? 'Приведены два различных примера-аргумента из прочитанного текста с пояснением их роли.'
                : 'Для уверенных 4 баллов по К2 раскройте оба примера строго из прочитанного текста и поясните значение каждого.',
          },
          {
            code: 'К3',
            title: 'Смысловая цельность и связность',
            score: hasThreeParagraphs ? 2 : 1,
            maxScore: 2,
            comment: hasThreeParagraphs
              ? 'Мысль развивается последовательно, переходы между абзацами логичны.'
              : 'Разделите тезис, два примера из текста и вывод на отдельные логические абзацы.',
          },
          {
            code: 'К4',
            title: 'Композиционная стройность',
            score: 1,
            maxScore: 1,
            comment: 'Выдержаны вступление, основная часть и заключение.',
          },
        ]
      : [
          {
            code: 'К1',
            title: 'Обоснованный ответ на вопрос',
            score: 0,
            maxScore: 1,
            comment: `Менее 70 слов (${words} сл.) — по требованиям ФИПИ по К1–К4 выставляется 0 баллов.`,
          },
          {
            code: 'К2',
            title: 'Два примера-аргумента из текста',
            score: 0,
            maxScore: 4,
            comment: 'Объём меньше минимального порога в 70 слов.',
          },
          {
            code: 'К3',
            title: 'Смысловая цельность и связность',
            score: 0,
            maxScore: 2,
            comment: 'Объём меньше минимального порога в 70 слов.',
          },
          {
            code: 'К4',
            title: 'Композиционная стройность',
            score: 0,
            maxScore: 1,
            comment: 'Объём меньше минимального порога в 70 слов.',
          },
        ];

    const total = criteria.reduce((sum, c) => sum + c.score, 0);

    return {
      isDemo: true,
      totalScore: total,
      maxTotalScore: 8,
      verdictLabel: sufficient
        ? `Предварительная оценка: ${total} из 8 (Демо)`
        : '0 баллов: менее 70 слов (Демо)',
      rubricNote:
        'В К2 засчитываются только два примера-аргумента из прочитанного текста с пояснением их смысла. Грамотность (ГК1–ГК4) и ФК1 оцениваются отдельно.',
      criteria,
      strengths: [
        sufficient
          ? `Объём ${words} слов соответствует порогу ОГЭ (от 70 слов).`
          : 'Черновик содержит заготовку ответа на поставленный вопрос.',
        'Сохранена структура сочинения-рассуждения (тезис → аргументация → вывод).',
      ],
      improvements: [
        'Проверьте К2: оба примера должны опираться именно на прочитанный текст (номера предложений / пересказ эпизодов) с пояснением роли каждого.',
        'Уточните связки перед выводом («Этот фрагмент подтверждает, что...») и проверьте грамотность.',
      ],
    };
  }

  if (payload.examType === 'FINAL_ESSAY') {
    const req1Passed = words >= 250;
    const req2Passed = hasText;
    const k1Passed = req1Passed && req2Passed;
    const k2Passed = req1Passed && !hasForbiddenPopCulture;
    const k3Passed = req1Passed && paragraphs.length >= 3;
    const k4Passed = req1Passed;
    const k5Passed = req1Passed;

    const atLeastOneOfK3ToK5 = k3Passed || k4Passed || k5Passed;
    const overallPassed =
      req1Passed && req2Passed && k1Passed && k2Passed && atLeastOneOfK3ToK5;

    const requirements: AiRequirementCheck[] = [
      {
        code: 'Т1',
        title: 'Требование 1 · Объём (≥ 250 слов)',
        passed: req1Passed,
        statusLabel: req1Passed ? 'Зачёт' : 'Незачёт',
        comment: req1Passed
          ? `Объём ${words} слов (порог 250 слов пройден; рекомендуется 350+).`
          : `В работе ${words} слов при жёстком минимуме 250 слов — автоматический НЕЗАЧЁТ за всю работу.`,
      },
      {
        code: 'Т2',
        title: 'Требование 2 · Самостоятельность',
        passed: req2Passed,
        statusLabel: req2Passed ? 'Зачёт' : 'Незачёт',
        comment: req2Passed
          ? 'Признаков механического копирования в черновике не обнаружено.'
          : 'Отсутствует авторский текст работы.',
      },
    ];

    const criteria: AiCriterionScore[] = [
      {
        code: 'К1',
        title: 'Соответствие теме (обязательный)',
        score: k1Passed ? 1 : 0,
        maxScore: 1,
        passed: k1Passed,
        statusLabel: k1Passed ? 'Зачёт' : 'Незачёт',
        comment: k1Passed
          ? 'Рассуждение раскрывает выбранную тему итогового сочинения.'
          : 'Не выполнены базовые требования объёма или содержания по теме.',
      },
      {
        code: 'К2',
        title: 'Аргументация и литература (обязательный)',
        score: k2Passed ? 1 : 0,
        maxScore: 1,
        passed: k2Passed,
        statusLabel: k2Passed ? 'Зачёт' : 'Незачёт',
        comment: hasForbiddenPopCulture
          ? 'Обнаружено упоминание комиксов/аниме/манги/фанфиков/игр — в итоговом сочинении нужен анализ опубликованного литературного произведения.'
          : k2Passed
          ? 'Привлечён литературный материал для аргументации тезиса.'
          : 'При объёме < 250 слов или отсутствии анализа литературного произведения выставляется Незачёт.',
      },
      {
        code: 'К3',
        title: 'Композиция и логика',
        score: k3Passed ? 1 : 0,
        maxScore: 1,
        passed: k3Passed,
        statusLabel: k3Passed ? 'Зачёт' : 'Незачёт',
        comment: k3Passed
          ? 'Композиция выдержана: вступление с тезисом, литературная аргументация, вывод.'
          : 'Выделите отдельные абзацы для вступления, аргументов и заключения.',
      },
      {
        code: 'К4',
        title: 'Качество письменной речи',
        score: k4Passed ? 1 : 0,
        maxScore: 1,
        passed: k4Passed,
        statusLabel: k4Passed ? 'Зачёт' : 'Незачёт',
        comment: k4Passed
          ? 'Мысли выражены связно и стилистически уместно.'
          : 'Расширьте текст и проверьте точность словоупотребления.',
      },
      {
        code: 'К5',
        title: 'Грамотность (≤ 5 ош. / 100 сл.)',
        score: k5Passed ? 1 : 0,
        maxScore: 1,
        passed: k5Passed,
        statusLabel: k5Passed ? 'Зачёт' : 'Незачёт',
        comment: k5Passed
          ? 'Порог: суммарно не более 5 орфографических, пунктуационных и грамматических ошибок на 100 слов.'
          : 'Требуется доработка объёма и проверка всех типов ошибок (порог: ≤ 5 на 100 слов).',
      },
    ];

    const passedCriteriaCount = criteria.filter((c) => c.passed).length;

    return {
      isDemo: true,
      isPassFail: true,
      overallPassed,
      totalScore: passedCriteriaCount,
      maxTotalScore: 5,
      verdictLabel: overallPassed
        ? 'ИТОГ: ЗАЧЁТ (Демо)'
        : !req1Passed
        ? 'ИТОГ: НЕЗАЧЁТ (менее 250 слов)'
        : 'ИТОГ: НЕЗАЧЁТ (Демо)',
      rubricNote:
        'Для «ЗАЧЁТА» необходимы Требования 1–2, «Зачёт» по К1 и К2, а также «Зачёт» хотя бы по одному из К3–К5.',
      requirements,
      criteria,
      strengths: [
        `Текущий объём текста: ${words} слов (строгий минимум — 250, рекомендуется 350+).`,
        overallPassed
          ? 'Соблюдены ключевые требования к итоговому сочинению и литературной аргументации.'
          : 'Тезис задан — осталось довести объём и проработать обязательные критерии К1–К2.',
      ],
      improvements: [
        hasForbiddenPopCulture
          ? 'Замените ссылки на комиксы, аниме, мангу, фанфики или видеоигры на опубликованное художественное/научное произведение.'
          : 'Замените простой пересказ сюжета анализом мотивов поступка героя и связи эпизода с тезисом.',
        'Перед сдачей пересчитайте ошибки: в К5 допустимо не более 5 орфографических, пунктуационных и грамматических ошибок суммарно на 100 слов.',
      ],
    };
  }

  // EGE_ESSAY (Задание 27 — 22 первичных балла, К1–К10)
  const sufficient = words >= 150;
  const k1Score = sufficient ? 1 : 0;
  const k2Score = k1Score === 0 ? 0 : words >= 190 ? 3 : 2;
  const k3Score = k1Score === 0 || hasForbiddenPopCulture ? 0 : 2;

  const criteria: AiCriterionScore[] = sufficient
    ? [
        {
          code: 'К1',
          title: 'Отражение позиции автора по проблеме',
          score: k1Score,
          maxScore: 1,
          comment:
            'Проблема указана в формулировке задания; позиция автора по ней отражена точно.',
        },
        {
          code: 'К2',
          title: 'Комментарий к позиции автора',
          score: k2Score,
          maxScore: 3,
          comment:
            k2Score === 3
              ? 'Даны 2 примера-иллюстрации из текста, пояснение к каждому и анализ смысловой связи.'
              : 'Приведены 2 примера из текста; проверьте точность пояснений и анализа смысловой связи для 3/3.',
        },
        {
          code: 'К3',
          title: 'Собственное отношение к позиции автора',
          score: k3Score,
          maxScore: 2,
          comment: hasForbiddenPopCulture
            ? 'Обнаружена опора на запрещённый источник (комиксы/аниме/манга/фанфики/видеоигры) — по К3 выставляется 0 баллов.'
            : 'Собственная позиция сформулирована и обоснована допустимым примером-аргументом.',
        },
        {
          code: 'К4',
          title: 'Фактическая точность речи',
          score: 1,
          maxScore: 1,
          comment: 'Фактических искажений исходного текста и фоновых знаний не выявлено.',
        },
        {
          code: 'К5',
          title: 'Логичность речи',
          score: hasThreeParagraphs ? 2 : 1,
          maxScore: 2,
          comment: hasThreeParagraphs
            ? 'Последовательность изложения и абзацное членение соблюдены.'
            : 'Проверьте логические переходы и чёткое деление комментария, позиции автора и собственного мнения на абзацы.',
        },
        {
          code: 'К6',
          title: 'Соблюдение этических норм',
          score: 1,
          maxScore: 1,
          comment: 'Этических нарушений и речевой грубости не обнаружено.',
        },
        {
          code: 'К7',
          title: 'Орфографические нормы',
          score: 2,
          maxScore: 3,
          comment: 'Проверьте правописание Н/НН, НЕ с разными частями речи и чередующихся корней.',
        },
        {
          code: 'К8',
          title: 'Пунктуационные нормы',
          score: 2,
          maxScore: 3,
          comment: 'Перепроверьте запятые на стыке союзов, при вводных словах и причастных оборотах.',
        },
        {
          code: 'К9',
          title: 'Грамматические нормы',
          score: 2,
          maxScore: 3,
          comment: 'Нарушений видо-временной соотнесённости глаголов и управления не выявлено.',
        },
        {
          code: 'К10',
          title: 'Речевые нормы',
          score: 1,
          maxScore: 3,
          comment: 'Обратите внимание на возможные лексические повторы и точность сочетаемости слов.',
        },
      ]
    : [
        {
          code: 'К1',
          title: 'Отражение позиции автора по проблеме',
          score: 0,
          maxScore: 1,
          comment: `Объём ${words} сл. меньше 150 слов — по правилам ФИПИ все критерии К1–К10 обнуляются.`,
        },
        {
          code: 'К2',
          title: 'Комментарий к позиции автора',
          score: 0,
          maxScore: 3,
          comment: '0 баллов (менее 150 слов; также К2 = 0 при К1 = 0).',
        },
        {
          code: 'К3',
          title: 'Собственное отношение к позиции автора',
          score: 0,
          maxScore: 2,
          comment: '0 баллов (менее 150 слов; также К3 = 0 при К1 = 0).',
        },
        {
          code: 'К4',
          title: 'Фактическая точность речи',
          score: 0,
          maxScore: 1,
          comment: '0 баллов (объём менее 150 слов).',
        },
        {
          code: 'К5',
          title: 'Логичность речи',
          score: 0,
          maxScore: 2,
          comment: '0 баллов (объём менее 150 слов).',
        },
        {
          code: 'К6',
          title: 'Соблюдение этических норм',
          score: 0,
          maxScore: 1,
          comment: '0 баллов (объём менее 150 слов).',
        },
        {
          code: 'К7',
          title: 'Орфографические нормы',
          score: 0,
          maxScore: 3,
          comment: '0 баллов (объём менее 150 слов).',
        },
        {
          code: 'К8',
          title: 'Пунктуационные нормы',
          score: 0,
          maxScore: 3,
          comment: '0 баллов (объём менее 150 слов).',
        },
        {
          code: 'К9',
          title: 'Грамматические нормы',
          score: 0,
          maxScore: 3,
          comment: '0 баллов (объём менее 150 слов).',
        },
        {
          code: 'К10',
          title: 'Речевые нормы',
          score: 0,
          maxScore: 3,
          comment: '0 баллов (объём менее 150 слов).',
        },
      ];

  const total = criteria.reduce((sum, c) => sum + c.score, 0);

  return {
    isDemo: true,
    totalScore: total,
    maxTotalScore: 22,
    verdictLabel: sufficient
      ? `Предварительная оценка: ${total} из 22 (Демо)`
      : '0 баллов: менее 150 слов (Демо)',
    rubricNote:
      'Порог ЕГЭ — 150 слов (< 150 слов = 0 по К1–К10). Проблема уже задана в условии; при К1 = 0 критерии К2 и К3 обнуляются. В К3 запрещены комиксы, аниме, манга, фанфики и видеоигры.',
    criteria,
    strengths: [
      `Объём работы: ${words} слов (строгий минимум ЕГЭ — 150 слов).`,
      sufficient
        ? 'Оценка рассчитана по актуальной 22-балльной шкале ФИПИ (К1–К10).'
        : 'После добора объёма до 150+ слов будут начислены баллы по всем критериям К1–К10.',
    ],
    improvements: [
      hasForbiddenPopCulture
        ? 'Замените в К3 аргумент из комиксов/аниме/манги/фанфиков/видеоигр на пример из литературы, истории, науки или реального жизненного опыта.'
        : 'В К2 не просто назовите смысловую связь (дополнение, противопоставление), но и проанализируйте, как она раскрывает позицию автора.',
      'Перечитайте черновик на предмет речевых повторов (К10) и запятых при стыке союзов и оборотах (К8).',
    ],
  };
}

function extractJsonObject(rawText: string): Record<string, unknown> | null {
  const cleaned = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```\$/i, '')
    .trim();
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    return null;
  }
  try {
    return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as Record<
      string,
      unknown
    >;
  } catch {
    return null;
  }
}

export async function evaluateEssayWithAI(
  payload: AiGradingPayload
): Promise<AiGradingReport> {
  const endpoint = AI_PROXY_ENDPOINT.trim();
  if (endpoint) {
    const words = countEssayWords(payload.studentText);
    const minWords = MIN_WORDS_BY_EXAM[payload.examType];
    const isFinal = payload.examType === 'FINAL_ESSAY';

    const systemPrompt = [
      'Ты строгий и объективный эксперт ЕГЭ и ОГЭ по русскому языку.',
      'Проверь письменную работу ученика строго по актуальным критериям ФИПИ и верни ответ ИСКЛЮЧИТЕЛЬНО в виде валидного JSON-объекта (без markdown-обёрток ```json и без лишнего текста до или после JSON).',
      isFinal
        ? 'Схема JSON для Итогового сочинения:\n{"totalScore":5,"maxTotalScore":5,"verdictLabel":"Итог: ЗАЧЁТ (YandexGPT Pro)","isPassFail":true,"overallPassed":true,"rubricNote":"...","requirements":[{"code":"Т1","title":"Объём не менее 250 слов","passed":true,"statusLabel":"Зачёт","comment":"..."},{"code":"Т2","title":"Самостоятельность написания","passed":true,"statusLabel":"Зачёт","comment":"..."}],"criteria":[{"code":"К1","title":"Соответствие теме","score":1,"maxScore":1,"passed":true,"statusLabel":"Зачёт","comment":"..."},{"code":"К2","title":"Аргументация. Привлечение литературного материала","score":1,"maxScore":1,"passed":true,"statusLabel":"Зачёт","comment":"..."},{"code":"К3","title":"Композиция и логика рассуждения","score":1,"maxScore":1,"passed":true,"statusLabel":"Зачёт","comment":"..."},{"code":"К4","title":"Качество письменной речи","score":1,"maxScore":1,"passed":true,"statusLabel":"Зачёт","comment":"..."},{"code":"К5","title":"Грамотность","score":1,"maxScore":1,"passed":true,"statusLabel":"Зачёт","comment":"..."}],"strengths":["Сильная сторона 1","Сильная сторона 2"],"improvements":["Конкретная ошибка с исправлением или совет 1","Совет 2"]}'
        : 'Схема JSON для ОГЭ/ЕГЭ:\n{"totalScore":0,"maxTotalScore":22,"verdictLabel":"Оценка эксперта: X из Y баллов (YandexGPT Pro)","rubricNote":"...","criteria":[{"code":"К1","title":"Название критерия","score":0,"maxScore":1,"comment":"Подробный разбор по критерию"}],"strengths":["Что получилось хорошо 1","Что получилось хорошо 2"],"improvements":["Выписанная ошибка из текста ученика с правильным вариантом 1","Совет по доработке 2"]}',
      'Обязательно проверь орфографию, пунктуацию, грамматику и речь в тексте ученика и выпиши найденные ошибки с исправлением в массив improvements.',
    ].join('\n\n');

    const userPrompt = [
      `ТИП РАБОТЫ: ${EXAM_TITLES[payload.examType]}`,
      `ЗАДАНИЕ: ${payload.promptText}`,
      payload.sourceText ? `ИСХОДНЫЙ ТЕКСТ:\n${payload.sourceText}` : '',
      `ТЕКСТ УЧЕНИКА (${words} слов, минимум по ФИПИ: ${minWords} слов):\n${payload.studentText.trim()}`,
      getOfficialRubricInstructions(payload.examType),
    ]
      .filter(Boolean)
      .join('\n\n');

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        mode: 'check_essay',
        systemPrompt,
        userPrompt,
      }),
    });

    if (!response.ok) {
      throw new Error(`Ошибка сервера проверки: ${response.status}`);
    }

    const data = (await response.json()) as { reply?: string; error?: string };
    if (data.error) {
      throw new Error(data.error);
    }

       const parsed = data.reply ? extractJsonObject(data.reply) : null;
    if (parsed && Array.isArray(parsed.criteria)) {
      const demoFallback = buildDemoReport(payload);
      const rawCriteria = parsed.criteria as Array<Partial<AiCriterionScore>>;

      const normalizedCriteria: AiCriterionScore[] = demoFallback.criteria.map(
        (template, idx) => {
          const found =
            rawCriteria.find(
              (c) =>
                typeof c.code === 'string' &&
                c.code.trim().toUpperCase() === template.code.toUpperCase()
            ) ?? rawCriteria[idx];

          const maxScore = template.maxScore;
          const rawScore =
            typeof found?.score === 'number' && Number.isFinite(found.score)
              ? Math.round(found.score)
              : 0;
          const clampedScore = Math.max(0, Math.min(rawScore, maxScore));

          return {
            code: template.code,
            title:
              typeof found?.title === 'string' && found.title.trim()
                ? found.title.trim()
                : template.title,
            score: clampedScore,
            maxScore,
            passed:
              typeof found?.passed === 'boolean'
                ? found.passed
                : clampedScore > 0,
            statusLabel:
              typeof found?.statusLabel === 'string'
                ? found.statusLabel
                : template.statusLabel,
            comment:
              typeof found?.comment === 'string' && found.comment.trim()
                ? found.comment.trim()
                : template.comment,
          };
        }
      );

      const computedTotal = normalizedCriteria.reduce(
        (sum, item) => sum + item.score,
        0
      );
      const computedMax = normalizedCriteria.reduce(
        (sum, item) => sum + item.maxScore,
        0
      );

      return {
        isDemo: false,
        totalScore: isFinal
          ? typeof parsed.totalScore === 'number'
            ? parsed.totalScore
            : computedTotal
          : computedTotal,
        maxTotalScore: isFinal ? 5 : computedMax,
        verdictLabel: isFinal
          ? typeof parsed.verdictLabel === 'string'
            ? parsed.verdictLabel
            : demoFallback.verdictLabel
          : `Оценка эксперта: ${computedTotal} из ${computedMax} баллов`,
        isPassFail:
          typeof parsed.isPassFail === 'boolean'
            ? parsed.isPassFail
            : demoFallback.isPassFail,
        overallPassed:
          typeof parsed.overallPassed === 'boolean'
            ? parsed.overallPassed
            : demoFallback.overallPassed,
        requirements: Array.isArray(parsed.requirements)
          ? (parsed.requirements as AiRequirementCheck[])
          : demoFallback.requirements,
        rubricNote:
          typeof parsed.rubricNote === 'string'
            ? parsed.rubricNote
            : demoFallback.rubricNote,
        criteria: normalizedCriteria,
        strengths: Array.isArray(parsed.strengths)
          ? (parsed.strengths as string[])
          : demoFallback.strengths,
        improvements: Array.isArray(parsed.improvements)
          ? (parsed.improvements as string[])
          : demoFallback.improvements,
      };
    }
      };
    }

    throw new Error('ИИ вернул некорректный формат отчёта. Попробуйте ещё раз.');
  }

  return buildDemoReport(payload);
}
