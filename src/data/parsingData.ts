import {
  MorphologicalParsingQuestion,
  PhoneticParsingQuestion,
  SyntacticParsingQuestion,
} from '../types/platform';

export const phoneticParsingQuestions: PhoneticParsingQuestion[] = [
  {
    id: 'parse-phon-1',
    type: 'parsing',
    mode: 'phonetic',
    difficulty: 'base',
    topicTag: 'Фонетический разбор',
    prompt:
      'Вставьте пропущенную букву, укажите количество слогов, разделите слово на слоги и выполните фонетический разбор слова:',
    displayWord: 'ж..лтые',
    missingLetter: 'ё',
    fullWord: 'жёлтые',
    expectedSyllableCount: 3,
    expectedSyllableDivision: 'жёл-ты-е',
    expectedLetterCount: 6,
    expectedSoundCount: 7,
    letterRows: [
      {
        letter: 'ж',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'ж',
            soundType: 'consonant',
            voicing: 'voiced_paired',
            hardness: 'hard_unpaired',
          },
        ],
      },
      {
        letter: 'ё',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'о\u0301',
            soundType: 'vowel',
            stress: 'stressed',
          },
        ],
      },
      {
        letter: 'л',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'л',
            soundType: 'consonant',
            voicing: 'voiced_unpaired',
            hardness: 'hard_paired',
          },
        ],
      },
      {
        letter: 'т',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'т',
            soundType: 'consonant',
            voicing: 'voiceless_paired',
            hardness: 'hard_paired',
          },
        ],
      },
      {
        letter: 'ы',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'ы',
            soundType: 'vowel',
            stress: 'unstressed',
          },
        ],
      },
      {
        letter: 'е',
        soundCount: 2,
        sounds: [
          {
            expectedSound: "й'",
            soundType: 'consonant',
            voicing: 'voiced_unpaired',
            hardness: 'soft_unpaired',
          },
          {
            expectedSound: 'э',
            soundType: 'vowel',
            stress: 'unstressed',
          },
        ],
      },
    ],
    ruleTitle: 'Фонетический разбор слова «жёлтые»',
    ruleExplanation:
      'В слове «жёлтые» 6 букв, 7 звуков и 3 слога (жёл-ты-е). Согласный [ж] звонкий парный (ж/ш) и всегда твёрдый (непарный), поэтому «ё» после него даёт один ударный звук [о́]. Буква «е» после гласной «ы» распадается на два звука: согласный [й\'] (звонкий непарный, мягкий непарный) и безударный гласный [э].',
    hint: 'Количество слогов равно числу гласных; буква «е» после гласной даёт 2 звука.',
  },
  {
    id: 'parse-phon-2',
    type: 'parsing',
    mode: 'phonetic',
    difficulty: 'base',
    topicTag: 'Фонетический разбор',
    prompt: 'Выполните полный фонетический разбор слова «маяк»:',
    displayWord: 'маяк',
    fullWord: 'маяк',
    expectedSyllableCount: 2,
    expectedSyllableDivision: 'ма-як',
    expectedLetterCount: 4,
    expectedSoundCount: 5,
    letterRows: [
      {
        letter: 'м',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'м',
            soundType: 'consonant',
            voicing: 'voiced_unpaired',
            hardness: 'hard_paired',
          },
        ],
      },
      {
        letter: 'а',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'а',
            soundType: 'vowel',
            stress: 'unstressed',
          },
        ],
      },
      {
        letter: 'я',
        soundCount: 2,
        sounds: [
          {
            expectedSound: "й'",
            soundType: 'consonant',
            voicing: 'voiced_unpaired',
            hardness: 'soft_unpaired',
          },
          {
            expectedSound: 'а\u0301',
            soundType: 'vowel',
            stress: 'stressed',
          },
        ],
      },
      {
        letter: 'к',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'к',
            soundType: 'consonant',
            voicing: 'voiceless_paired',
            hardness: 'hard_paired',
          },
        ],
      },
    ],
    ruleTitle: 'Фонетический разбор слова «маяк»',
    ruleExplanation:
      'В слове «маяк» 4 буквы, но 5 звуков (2 слога: ма-як): буква «я» после гласной «а» обозначает два звука — согласный звонкий непарный мягкий непарный [й\'] и ударный гласный [а́]. Сонорный [м] — звонкий непарный, твёрдый парный; [к] — глухой парный, твёрдый парный.',
    hint: 'Буква «я» после гласного обозначает два звука: [й\'] и [а́].',
  },
  {
    id: 'parse-phon-3',
    type: 'parsing',
    mode: 'phonetic',
    difficulty: 'base',
    topicTag: 'Фонетический разбор',
    prompt: 'Выполните фонетический разбор слова «день» (с мягким знаком):',
    displayWord: 'день',
    fullWord: 'день',
    expectedSyllableCount: 1,
    expectedSyllableDivision: 'день',
    expectedLetterCount: 4,
    expectedSoundCount: 3,
    letterRows: [
      {
        letter: 'д',
        soundCount: 1,
        sounds: [
          {
            expectedSound: "д'",
            soundType: 'consonant',
            voicing: 'voiced_paired',
            hardness: 'soft_paired',
          },
        ],
      },
      {
        letter: 'е',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'э\u0301',
            soundType: 'vowel',
            stress: 'stressed',
          },
        ],
      },
      {
        letter: 'н',
        soundCount: 1,
        sounds: [
          {
            expectedSound: "н'",
            soundType: 'consonant',
            voicing: 'voiced_unpaired',
            hardness: 'soft_paired',
          },
        ],
      },
      {
        letter: 'ь',
        soundCount: 0,
        sounds: [],
      },
    ],
    ruleTitle: 'Фонетический разбор слова «день»',
    ruleExplanation:
      'В слове «день» 4 буквы, но 3 звука (1 слог): мягкий знак (ь) звука не обозначает, а лишь указывает на мягкость предшествующего согласного [н\']. Буква «е» смягчает [д\'] и даёт один ударный звук [э́].',
    hint: 'Мягкий знак звука не обозначает — выберите 0 в столбце «Кол-во звуков».',
  },
    {
    id: 'parse-phon-4',
    type: 'parsing',
    mode: 'phonetic',
    difficulty: 'hard',
    topicTag: 'Фонетический разбор · 5–6 классы',
    prompt: 'Выполните фонетический разбор слова «едва»:',
    displayWord: 'едва',
    fullWord: 'едва',
    expectedSyllableCount: 2,
    expectedSyllableDivision: 'е-два',
    expectedLetterCount: 4,
    expectedSoundCount: 5,
    letterRows: [
      {
        letter: 'е',
        soundCount: 2,
        sounds: [
          {
            expectedSound: "й'",
            soundType: 'consonant',
            voicing: 'voiced_unpaired',
            hardness: 'soft_unpaired',
          },
          {
            expectedSound: 'и',
            soundType: 'vowel',
            stress: 'unstressed',
          },
        ],
      },
      {
        letter: 'д',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'д',
            soundType: 'consonant',
            voicing: 'voiced_paired',
            hardness: 'hard_paired',
          },
        ],
      },
      {
        letter: 'в',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'в',
            soundType: 'consonant',
            voicing: 'voiced_paired',
            hardness: 'hard_paired',
          },
        ],
      },
      {
        letter: 'а',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'а\u0301',
            soundType: 'vowel',
            stress: 'stressed',
          },
        ],
      },
    ],
    ruleTitle: 'Фонетический разбор слова «едва»',
    ruleExplanation:
      'В слове «едва» 4 буквы, но 5 звуков (2 слога: е-два́). Буква «е» стоит в начале слова, поэтому обозначает два звука — [й\'] и безударный гласный [и] (редукция безударного гласного после мягкого согласного).',
    hint: 'Буква «е» в начале слова обозначает 2 звука, а в безударном положении вместо [э] произносится [и].',
  },
  {
    id: 'parse-phon-5',
    type: 'parsing',
    mode: 'phonetic',
    difficulty: 'hard',
    topicTag: 'Фонетический разбор · 5–6 классы',
    prompt: 'Выполните фонетический разбор слова «листья»:',
    displayWord: 'листья',
    fullWord: 'листья',
    expectedSyllableCount: 2,
    expectedSyllableDivision: 'ли-стья',
    expectedLetterCount: 6,
    expectedSoundCount: 6,
    letterRows: [
      {
        letter: 'л',
        soundCount: 1,
        sounds: [
          {
            expectedSound: "л'",
            soundType: 'consonant',
            voicing: 'voiced_unpaired',
            hardness: 'soft_paired',
          },
        ],
      },
      {
        letter: 'и',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'и\u0301',
            soundType: 'vowel',
            stress: 'stressed',
          },
        ],
      },
      {
        letter: 'с',
        soundCount: 1,
        sounds: [
          {
            expectedSound: "с'",
            soundType: 'consonant',
            voicing: 'voiceless_paired',
            hardness: 'soft_paired',
          },
        ],
      },
      {
        letter: 'т',
        soundCount: 1,
        sounds: [
          {
            expectedSound: "т'",
            soundType: 'consonant',
            voicing: 'voiceless_paired',
            hardness: 'soft_paired',
          },
        ],
      },
      {
        letter: 'ь',
        soundCount: 0,
        sounds: [],
      },
      {
        letter: 'я',
        soundCount: 2,
        sounds: [
          {
            expectedSound: "й'",
            soundType: 'consonant',
            voicing: 'voiced_unpaired',
            hardness: 'soft_unpaired',
          },
          {
            expectedSound: 'а',
            soundType: 'vowel',
            stress: 'unstressed',
          },
        ],
      },
    ],
    ruleTitle: 'Фонетический разбор слова «листья»',
    ruleExplanation:
      'В слове «листья» 6 букв и 6 звуков (2 слога: ли́-стья): разделительный «ь» звука не даёт (0 звуков), зато буква «я» после «ь» обозначает два звука — [й\'] и [а]. Согласный [с\'] смягчается под влиянием последующего мягкого [т\'].',
    hint: 'Разделительный «ь» даёт 0 звуков, а «я» после него распадается на 2 звука: [й\'] и [а].',
  },
  {
    id: 'parse-phon-6',
    type: 'parsing',
    mode: 'phonetic',
    difficulty: 'hard',
    topicTag: 'Фонетический разбор · 5–6 классы',
    prompt: 'Выполните фонетический разбор слова «чайки»:',
    displayWord: 'чайки',
    fullWord: 'чайки',
    expectedSyllableCount: 2,
    expectedSyllableDivision: 'чай-ки',
    expectedLetterCount: 5,
    expectedSoundCount: 5,
    letterRows: [
      {
        letter: 'ч',
        soundCount: 1,
        sounds: [
          {
            expectedSound: "ч'",
            soundType: 'consonant',
            voicing: 'voiceless_unpaired',
            hardness: 'soft_unpaired',
          },
        ],
      },
      {
        letter: 'а',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'а\u0301',
            soundType: 'vowel',
            stress: 'stressed',
          },
        ],
      },
      {
        letter: 'й',
        soundCount: 1,
        sounds: [
          {
            expectedSound: "й'",
            soundType: 'consonant',
            voicing: 'voiced_unpaired',
            hardness: 'soft_unpaired',
          },
        ],
      },
      {
        letter: 'к',
        soundCount: 1,
        sounds: [
          {
            expectedSound: "к'",
            soundType: 'consonant',
            voicing: 'voiceless_paired',
            hardness: 'soft_paired',
          },
        ],
      },
      {
        letter: 'и',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'и',
            soundType: 'vowel',
            stress: 'unstressed',
          },
        ],
      },
    ],
    ruleTitle: 'Фонетический разбор слова «чайки»',
    ruleExplanation:
      'В слове «чайки» 5 букв и 5 звуков (2 слога: ча́й-ки). Согласные [ч\'] и [й\'] всегда мягкие и непарные по твёрдости-мягкости; [к\'] мягкий парный перед гласным [и].',
    hint: 'Не забудьте, что [ч\'] и [й\'] — непарные по мягкости согласные.',
  },
  {
    id: 'parse-phon-7',
    type: 'parsing',
    mode: 'phonetic',
    difficulty: 'hard',
    topicTag: 'Фонетический разбор · 5–6 классы',
    prompt: 'Выполните фонетический разбор слова «поёт»:',
    displayWord: 'поёт',
    fullWord: 'поёт',
    expectedSyllableCount: 2,
    expectedSyllableDivision: 'по-ёт',
    expectedLetterCount: 4,
    expectedSoundCount: 5,
    letterRows: [
      {
        letter: 'п',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'п',
            soundType: 'consonant',
            voicing: 'voiceless_paired',
            hardness: 'hard_paired',
          },
        ],
      },
      {
        letter: 'о',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'а',
            soundType: 'vowel',
            stress: 'unstressed',
          },
        ],
      },
      {
        letter: 'ё',
        soundCount: 2,
        sounds: [
          {
            expectedSound: "й'",
            soundType: 'consonant',
            voicing: 'voiced_unpaired',
            hardness: 'soft_unpaired',
          },
          {
            expectedSound: 'о\u0301',
            soundType: 'vowel',
            stress: 'stressed',
          },
        ],
      },
      {
        letter: 'т',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'т',
            soundType: 'consonant',
            voicing: 'voiceless_paired',
            hardness: 'hard_paired',
          },
        ],
      },
    ],
    ruleTitle: 'Фонетический разбор слова «поёт»',
    ruleExplanation:
      'В слове «поёт» 4 буквы, но 5 звуков (2 слога: по-ёт). Безударная «о» в первом предударном слоге произносится как [а], а ударная «ё» после гласной обозначает два звука — [й\'] и [о́].',
    hint: 'Буква «ё» стоит после гласной, поэтому даёт 2 звука ([й\'] и [о́]), а безударная «о» звучит как [а].',
  },
  {
    id: 'parse-phon-8',
    type: 'parsing',
    mode: 'phonetic',
    difficulty: 'hard',
    topicTag: 'Фонетический разбор · 5–6 классы',
    prompt: 'Выполните фонетический разбор слова «свою»:',
    displayWord: 'свою',
    fullWord: 'свою',
    expectedSyllableCount: 2,
    expectedSyllableDivision: 'сво-ю',
    expectedLetterCount: 4,
    expectedSoundCount: 5,
    letterRows: [
      {
        letter: 'с',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'с',
            soundType: 'consonant',
            voicing: 'voiceless_paired',
            hardness: 'hard_paired',
          },
        ],
      },
      {
        letter: 'в',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'в',
            soundType: 'consonant',
            voicing: 'voiced_paired',
            hardness: 'hard_paired',
          },
        ],
      },
      {
        letter: 'о',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'а',
            soundType: 'vowel',
            stress: 'unstressed',
          },
        ],
      },
      {
        letter: 'ю',
        soundCount: 2,
        sounds: [
          {
            expectedSound: "й'",
            soundType: 'consonant',
            voicing: 'voiced_unpaired',
            hardness: 'soft_unpaired',
          },
          {
            expectedSound: 'у\u0301',
            soundType: 'vowel',
            stress: 'stressed',
          },
        ],
      },
    ],
    ruleTitle: 'Фонетический разбор слова «свою»',
    ruleExplanation:
      'В слове «свою» 4 буквы, но 5 звуков (2 слога: сво-ю́). В первом предударном слоге после твёрдого [в] на месте буквы «о» произносится звук [а], а ударная «ю» после гласной обозначает [й\'] и [у́].',
    hint: 'Проверьте позицию буквы «ю» (после гласной — 2 звука) и безударную гласную «о».',
  },
    {
    id: 'parse-phon-9',
    type: 'parsing',
    mode: 'phonetic',
    difficulty: 'hard',
    topicTag: 'Фонетический разбор · 5–6 классы',
    prompt: 'Выполните фонетический разбор слова «яркую»:',
    displayWord: 'яркую',
    fullWord: 'яркую',
    expectedSyllableCount: 3,
    expectedSyllableDivision: 'яр-ку-ю',
    expectedLetterCount: 5,
    expectedSoundCount: 7,
    letterRows: [
      {
        letter: 'я',
        soundCount: 2,
        sounds: [
          {
            expectedSound: "й'",
            soundType: 'consonant',
            voicing: 'voiced_unpaired',
            hardness: 'soft_unpaired',
          },
          {
            expectedSound: 'а\u0301',
            soundType: 'vowel',
            stress: 'stressed',
          },
        ],
      },
      {
        letter: 'р',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'р',
            soundType: 'consonant',
            voicing: 'voiced_unpaired',
            hardness: 'hard_paired',
          },
        ],
      },
      {
        letter: 'к',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'к',
            soundType: 'consonant',
            voicing: 'voiceless_paired',
            hardness: 'hard_paired',
          },
        ],
      },
      {
        letter: 'у',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'у',
            soundType: 'vowel',
            stress: 'unstressed',
          },
        ],
      },
      {
        letter: 'ю',
        soundCount: 2,
        sounds: [
          {
            expectedSound: "й'",
            soundType: 'consonant',
            voicing: 'voiced_unpaired',
            hardness: 'soft_unpaired',
          },
          {
            expectedSound: 'у',
            soundType: 'vowel',
            stress: 'unstressed',
          },
        ],
      },
    ],
    ruleTitle: 'Фонетический разбор слова «яркую»',
    ruleExplanation:
      "В слове «яркую» 5 букв, но 7 звуков (3 слога: я́р-ку-ю)! Сразу две гласные буквы обозначают по два звука: «я» в начале слова ([й'] + [а́]) и «ю» после гласной ([й'] + [у]).",
    hint: 'В этом слове сразу две йотированные гласные в сильной позиции (в начале слова и после гласной).',
  },
];

export const morphologicalParsingQuestions: MorphologicalParsingQuestion[] = [
  {
    id: 'parse-morph-1',
    type: 'parsing',
    mode: 'morphological',
    difficulty: 'base',
    topicTag: 'Морфологический разбор',
    subtopic: 'Глаголы',
    prompt: 'Выполните морфологический разбор выделенного в предложении слова:',
    sentence:
      'А ранней весной в ещё бесцветном лесу появится прекрасный подснежник.',
    targetWord: 'появится',
    expectedPos: 'Глагол',
    expectedQuestions: ['что сделает?', 'что сделает'],
    expectedBaseForm: 'появиться',
    expectedFeatures: {
      aspect: 'совершенный',
      reflexivity: ['возвратный', 'невозвратный'],
      conjugation: 'II спряжение',
      tense: 'будущее',
      number: 'единственное',
      person: '3-е лицо',
    },
    expectedSyntacticRole: 'Сказуемое',
    ruleTitle: 'Морфологический разбор глагола «появится»',
    ruleExplanation:
      '«Появится» — глагол (что сделает?), начальная форма «появиться». Постоянные признаки: совершенный вид, возвратный (постфикс -ся), II спряжение. Непостоянные: изъявительное наклонение, будущее время, единственное число, 3-е лицо. В предложении является сказуемым.',
    hint: 'Задайте вопрос с приставкой «с-» (что сделает?), чтобы точно определить вид и время.',
  },
  {
    id: 'parse-morph-2',
    type: 'parsing',
    mode: 'morphological',
    difficulty: 'base',
    topicTag: 'Морфологический разбор',
    subtopic: 'Существительные',
    prompt: 'Выполните морфологический разбор выделенного существительного:',
    sentence: 'Утром над тихим озером поднялся лёгкий туман.',
    targetWord: 'озером',
    expectedPos: 'Существительное',
    expectedQuestions: ['над чем?', 'чем?', 'над чем', 'чем'],
    expectedBaseForm: 'озеро',
    expectedFeatures: {
      animacy: 'неодушевлённое',
      gender: 'средний',
      declension: '2-е склонение',
      case: 'творительный',
      number: 'единственное',
    },
    expectedSyntacticRole: ['Дополнение', 'Обстоятельство'],
    ruleTitle: 'Морфологический разбор существительного «озером»',
    ruleExplanation:
      '«Озером» — имя существительное (поднялся над чем? / где?), начальная форма «озеро». Неодушевлённое, средний род, 2-е склонение (окончание -о в им. п. ед. ч.), употреблено в творительном падеже, единственном числе. В предложении является дополнением (или обстоятельством места).',
    hint: 'Поставьте слово в именительный падеж единственного числа («озеро»), чтобы определить род и склонение.',
  },
  {
    id: 'parse-morph-3',
    type: 'parsing',
    mode: 'morphological',
    difficulty: 'base',
    topicTag: 'Морфологический разбор',
    subtopic: 'Глаголы',
    prompt: 'Выполните морфологический разбор выделенного глагола прошедшего времени:',
    sentence: 'Вчера над тихим прудом пролетела белая цапля.',
    targetWord: 'пролетела',
    expectedPos: 'Глагол',
    expectedQuestions: ['что сделала?', 'что сделала'],
    expectedBaseForm: 'пролететь',
    expectedFeatures: {
      aspect: 'совершенный',
      reflexivity: 'невозвратный',
      conjugation: 'I спряжение',
      tense: 'прошедшее',
      number: 'единственное',
      gender: 'Женский',
    },
    expectedSyntacticRole: 'Сказуемое',
    ruleTitle: 'Морфологический разбор глагола прошедшего времени «пролетела»',
    ruleExplanation:
      '«Пролетела» — глагол (что сделала?), начальная форма «пролететь». Постоянные признаки: совершенный вид, невозвратный, I спряжение. Непостоянные: изъявительное наклонение, прошедшее время, единственное число, женский род (лицо в прошедшем времени не определяется). В предложении — сказуемое.',
    hint: 'У глаголов в прошедшем времени вместо лица определяется род (в ед. ч.).',
  },
  {
    id: 'parse-morph-4',
    type: 'parsing',
    mode: 'morphological',
    difficulty: 'base',
    topicTag: 'Морфологический разбор',
    subtopic: 'Причастия',
    prompt: 'Выполните морфологический разбор выделенного причастия:',
    sentence: 'Ученик положил на стол прочитанную вчера книгу.',
    targetWord: 'прочитанную',
    expectedPos: 'Причастие',
    expectedQuestions: ['какую?', 'какую', 'что сделанную?', 'что сделанную'],
    expectedBaseForm: 'прочитанный',
    expectedFeatures: {
      voice: 'страдательное',
      tense: 'прошедшее',
      aspect: 'совершенный',
      form: 'полная',
      case: 'винительный',
      number: 'единственное',
    },
    expectedSyntacticRole: 'Определение',
    ruleTitle: 'Морфологический разбор причастия «прочитанную»',
    ruleExplanation:
      '«Прочитанную» — страдательное причастие прошедшего времени (книгу какую? — от глагола совершенного вида «прочитать»). Полная форма, винительный падеж, единственное число. В предложении является определением.',
    hint: 'Проверьте суффикс -НН-: предмет испытал действие на себе (книгу прочитали), значит причастие страдательное.',
  },
  {
    id: 'parse-morph-5',
    type: 'parsing',
    mode: 'morphological',
    difficulty: 'base',
    topicTag: 'Морфологический разбор',
    subtopic: 'Наречия',
    prompt: 'Выполните морфологический разбор выделенного наречия:',
    sentence: 'Разведчик осторожно ступил на скрипнувший мостик.',
    targetWord: 'осторожно',
    expectedPos: 'Наречие',
    expectedQuestions: ['как?', 'как', 'каким образом?', 'каким образом'],
    expectedBaseForm: 'осторожно',
    expectedFeatures: {
      category: 'образа действия',
      invariability: 'неизменяемое',
    },
    expectedSyntacticRole: 'Обстоятельство',
    ruleTitle: 'Морфологический разбор наречия «осторожно»',
    ruleExplanation:
      '«Осторожно» — наречие образа действия (ступил как?), неизменяемая часть речи (начальная форма совпадает с исходной). В предложении выполняет роль обстоятельства.',
    hint: 'Задайте вопрос от глагола «ступил» и помните, что наречие не склоняется и не спрягается.',
  },
];

export const syntacticParsingQuestions: SyntacticParsingQuestion[] = [
  {
    id: 'parse-synt-1',
    type: 'parsing',
    mode: 'syntactic',
    difficulty: 'base',
    topicTag: 'Синтаксический разбор',
    prompt:
      'Разберите предложение по членам (нажимайте на слова для смены подчёркивания) и отметьте характеристики предложения:',
    sentence: 'Я собираю в осеннем лесу жёлтые, зелёные, красные листья.',
    tokens: [
      { word: 'Я', expectedRole: 'subject' },
      { word: 'собираю', expectedRole: 'predicate' },
      { word: 'в', expectedRole: 'none' },
      { word: 'осеннем', expectedRole: 'attribute' },
      { word: 'лесу', expectedRole: 'adverbial' },
      { word: 'жёлтые', trailingPunct: ',', expectedRole: 'attribute' },
      { word: 'зелёные', trailingPunct: ',', expectedRole: 'attribute' },
      { word: 'красные', expectedRole: 'attribute' },
      { word: 'листья', trailingPunct: '.', expectedRole: 'object' },
    ],
    expectedCharacteristics: [
      'Повествовательное',
      'Невосклицательное',
      'Простое',
      'Двусоставное',
      'Распространённое',
      'Осложнено однородными членами',
    ],
    ruleTitle: 'Синтаксический разбор простого осложнённого предложения',
    ruleExplanation:
      'Грамматическая основа: «я собираю» (подлежащее + сказуемое). Предлог «в» не является членом предложения и не подчёркивается. Второстепенные члены: «лесу» (где? — обстоятельство), «осеннем» (каком? — определение), «жёлтые, зелёные, красные» (какие? — однородные определения), «листья» (что? — дополнение).',
    hint: 'Сначала выделите основу «я собираю». Помните: предлоги («в») и союзы членами предложения не являются — не подчёркивайте их.',
  },
  {
    id: 'parse-synt-2',
    type: 'parsing',
    mode: 'syntactic',
    difficulty: 'base',
    topicTag: 'Синтаксический разбор',
    prompt:
      'Подчеркните все члены предложения и выберите его характеристики:',
    sentence: 'Тёплый ветер осторожно колышет золотые колосья.',
    tokens: [
      { word: 'Тёплый', expectedRole: 'attribute' },
      { word: 'ветер', expectedRole: 'subject' },
      { word: 'осторожно', expectedRole: 'adverbial' },
      { word: 'колышет', expectedRole: 'predicate' },
      { word: 'золотые', expectedRole: 'attribute' },
      { word: 'колосья', trailingPunct: '.', expectedRole: 'object' },
    ],
    expectedCharacteristics: [
      'Повествовательное',
      'Невосклицательное',
      'Простое',
      'Двусоставное',
      'Распространённое',
    ],
    ruleTitle: 'Синтаксический разбор неосложнённого предложения',
    ruleExplanation:
      'Основа — «ветер колышет» (двусоставное). «Тёплый» и «золотые» — определения; «осторожно» (как?) — обстоятельство образа действия; «колосья» (что?) — прямое дополнение. Однородных членов, обращений и вводных слов нет.',
    hint: 'Проверьте, есть ли в предложении перечисления, обращения или вводные слова.',
  },
  {
    id: 'parse-synt-3',
    type: 'parsing',
    mode: 'syntactic',
    difficulty: 'base',
    topicTag: 'Синтаксический разбор',
    prompt:
      'Разберите предложение по членам (не подчёркивайте предлоги и союзы) и отметьте характеристики:',
    sentence: 'На тихой поляне зреет земляника и поют птицы.',
    tokens: [
      { word: 'На', expectedRole: 'none' },
      { word: 'тихой', expectedRole: 'attribute' },
      { word: 'поляне', expectedRole: 'adverbial' },
      { word: 'зреет', expectedRole: 'predicate' },
      { word: 'земляника', expectedRole: 'subject' },
      { word: 'и', expectedRole: 'none' },
      { word: 'поют', expectedRole: 'predicate' },
      { word: 'птицы', trailingPunct: '.', expectedRole: 'subject' },
    ],
    expectedCharacteristics: [
      'Повествовательное',
      'Невосклицательное',
      'Сложное',
      'Двусоставное',
      'Распространённое',
    ],
    ruleTitle: 'Синтаксический разбор сложносочинённого предложения',
    ruleExplanation:
      'Две грамматические основы: «земляника зреет» и «птицы поют» — предложение сложное (ССП, с общим второстепенным членом «на поляне»). Предлог «на» и союз «и» — служебные части речи, они не являются членами предложения и не подчёркиваются.',
    hint: 'Найдите обе основы и не подчёркивайте предлог «на» и сочинительный союз «и».',
  },
    {
    id: 'parse-synt-4',
    type: 'parsing',
    mode: 'syntactic',
    difficulty: 'hard',
    topicTag: 'Синтаксический разбор · 5–6 классы',
    prompt:
      'Разберите предложение по членам (не подчёркивайте предлоги, союзы и обращения) и отметьте характеристики:',
    sentence: 'Ребята, берегите природу родного края!',
    tokens: [
      { word: 'Ребята', trailingPunct: ',', expectedRole: 'none' },
      { word: 'берегите', expectedRole: 'predicate' },
      { word: 'природу', expectedRole: 'object' },
      { word: 'родного', expectedRole: 'attribute' },
      { word: 'края', trailingPunct: '!', expectedRole: 'attribute', acceptableRoles: ['attribute', 'object'] },
    ],
    expectedCharacteristics: [
      'Побудительное',
      'Восклицательное',
      'Простое',
      'Односоставное',
      'Распространённое',
      'Осложнено обращениями',
    ],
    ruleTitle: 'Синтаксический разбор предложения с обращением',
    ruleExplanation:
      'Грамматическая основа состоит только из сказуемого «берегите» (односоставное определённо-личное предложение). Слово «ребята» — это обращение, оно не является членом предложения и не подчёркивается.',
    hint: 'Обращение «ребята» не является членом предложения, а подлежащего здесь нет.',
  },
  {
    id: 'parse-synt-5',
    type: 'parsing',
    mode: 'syntactic',
    difficulty: 'hard',
    topicTag: 'Синтаксический разбор · 5–6 классы',
    prompt:
      'Разберите предложение по членам (не подчёркивайте предлоги и союзы) и отметьте характеристики:',
    sentence: 'Тёплый ветер разогнал тучи, и над лесом засияло яркое солнце.',
    tokens: [
      { word: 'Тёплый', expectedRole: 'attribute' },
      { word: 'ветер', expectedRole: 'subject' },
      { word: 'разогнал', expectedRole: 'predicate' },
      { word: 'тучи', trailingPunct: ',', expectedRole: 'object' },
      { word: 'и', expectedRole: 'none' },
      { word: 'над', expectedRole: 'none' },
      { word: 'лесом', expectedRole: 'adverbial' },
      { word: 'засияло', expectedRole: 'predicate' },
      { word: 'яркое', expectedRole: 'attribute' },
      { word: 'солнце', trailingPunct: '.', expectedRole: 'subject' },
    ],
    expectedCharacteristics: [
      'Повествовательное',
      'Невосклицательное',
      'Сложное',
      'Двусоставное',
      'Распространённое',
    ],
    ruleTitle: 'Синтаксический разбор сложносочинённого предложения (ССП)',
    ruleExplanation:
      'В предложении две грамматические основы: «ветер разогнал» и «солнце засияло», соединённые сочинительным союзом «и». Союз «и» и предлог «над» не подчёркиваются.',
    hint: 'Выделите две грамматические основы до и после запятой с союзом «и».',
  },
  {
    id: 'parse-synt-6',
    type: 'parsing',
    mode: 'syntactic',
    difficulty: 'hard',
    topicTag: 'Синтаксический разбор · 5–6 классы',
    prompt:
      'Разберите предложение по членам (не подчёркивайте предлоги и союзы) и отметьте характеристики:',
    sentence: 'Осенью перелётные птицы покидают леса и улетают в тёплые страны.',
    tokens: [
      { word: 'Осенью', expectedRole: 'adverbial' },
      { word: 'перелётные', expectedRole: 'attribute' },
      { word: 'птицы', expectedRole: 'subject' },
      { word: 'покидают', expectedRole: 'predicate' },
      { word: 'леса', expectedRole: 'object' },
      { word: 'и', expectedRole: 'none' },
      { word: 'улетают', expectedRole: 'predicate' },
      { word: 'в', expectedRole: 'none' },
      { word: 'тёплые', expectedRole: 'attribute' },
      { word: 'страны', trailingPunct: '.', expectedRole: 'adverbial' },
    ],
    expectedCharacteristics: [
      'Повествовательное',
      'Невосклицательное',
      'Простое',
      'Двусоставное',
      'Распространённое',
      'Осложнено однородными членами',
    ],
    ruleTitle: 'Простое предложение с однородными сказуемыми',
    ruleExplanation:
      'Здесь одна грамматическая основа с однородными сказуемыми: «птицы покидают и улетают» — поэтому предложение простое, а не сложное. «Осенью» (когда?) и «в страны» (куда?) — обстоятельства.',
    hint: 'Проверьте, одно ли подлежащее совершает оба действия («покидают» и «улетают»).',
  },
  {
    id: 'parse-synt-7',
    type: 'parsing',
    mode: 'syntactic',
    difficulty: 'hard',
    topicTag: 'Синтаксический разбор · 5–6 классы',
    prompt:
      'Разберите предложение по членам (не подчёркивайте предлоги и союзы) и отметьте характеристики:',
    sentence: 'Мы вернулись домой, когда над рекой опустился густой туман.',
    tokens: [
      { word: 'Мы', expectedRole: 'subject' },
      { word: 'вернулись', expectedRole: 'predicate' },
      { word: 'домой', trailingPunct: ',', expectedRole: 'adverbial' },
      { word: 'когда', expectedRole: 'none' },
      { word: 'над', expectedRole: 'none' },
      { word: 'рекой', expectedRole: 'adverbial' },
      { word: 'опустился', expectedRole: 'predicate' },
      { word: 'густой', expectedRole: 'attribute' },
      { word: 'туман', trailingPunct: '.', expectedRole: 'subject' },
    ],
    expectedCharacteristics: [
      'Повествовательное',
      'Невосклицательное',
      'Сложное',
      'Двусоставное',
      'Распространённое',
    ],
    ruleTitle: 'Синтаксический разбор сложноподчинённого предложения (СПП)',
    ruleExplanation:
      'Предложение сложное: главная часть «Мы вернулись домой» и придаточная «когда над рекой опустился густой туман» связаны подчинительным союзом «когда» (не подчёркивается).',
    hint: 'Найдите главную и придаточную основы; подчинительный союз «когда» не подчёркивается.',
  },
  {
    id: 'parse-synt-8',
    type: 'parsing',
    mode: 'syntactic',
    difficulty: 'hard',
    topicTag: 'Синтаксический разбор · 5–6 классы',
    prompt:
      'Разберите предложение по членам (не подчёркивайте предлоги и частицы) и отметьте характеристики:',
    sentence: 'Неужели ты прочитал эту увлекательную книгу за один вечер?',
    tokens: [
      { word: 'Неужели', expectedRole: 'none' },
      { word: 'ты', expectedRole: 'subject' },
      { word: 'прочитал', expectedRole: 'predicate' },
      { word: 'эту', expectedRole: 'attribute' },
      { word: 'увлекательную', expectedRole: 'attribute' },
      { word: 'книгу', expectedRole: 'object' },
      { word: 'за', expectedRole: 'none' },
      { word: 'один', expectedRole: 'attribute', acceptableRoles: ['attribute', 'adverbial'] },
      { word: 'вечер', trailingPunct: '?', expectedRole: 'adverbial' },
    ],
    expectedCharacteristics: [
      'Вопросительное',
      'Невосклицательное',
      'Простое',
      'Двусоставное',
      'Распространённое',
    ],
    ruleTitle: 'Синтаксический разбор вопросительного предложения с частицей',
    ruleExplanation:
      'Вопросительная частица «неужели» и предлог «за» — служебные части речи, они не являются членами предложения. Основа: «ты прочитал».',
    hint: 'Вопросительная частица «неужели» и предлог «за» не подчёркиваются.',
  },
];
