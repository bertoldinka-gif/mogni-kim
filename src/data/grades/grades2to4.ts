import {
  MorphemeQuestion,
  QuizQuestion,
  SyllableSplitQuestion,
  TaskModule,
  TextClozeQuestion,
  WordInputQuestion,
  WordOrderQuestion,
} from '../../types/platform';
import {
  grades2to4MorphemeQuestions,
  grades2to8Modules,
} from './grades2to8';

export { grades2to4MorphemeQuestions };

export const grades2to4VprQuestions: Array<
  QuizQuestion | TextClozeQuestion | WordOrderQuestion | SyllableSplitQuestion
> = [
  {
    id: 'g24-vpr-1-cloze',
    type: 'text_cloze',
    difficulty: 'base',
    topicTag: 'ВПР · 2 класс',
    subtopic: 'Вариант 1',
    prompt:
      'Задание 1. Внимательно прочитай текст и вставь пропущенные буквы и знаки препинания:',
    markupText:
      'В с{{о|а*}}ду мы п{{о*|а}}ймали еж{{а*|я}}[[.]] Мы принесли его д{{о*|а}}мой[[.]] Налили в миску м{{а|о*}}л{{а|о*}}ка[[.]] {{Е|Ё*}}ж фыркнул и принялся пит{{ь*|ъ}} молоко[[.]] Кошка {{м|М*}}урка с любопытством разглядывала гостя[[.]]',
    ruleTitle: 'Грамотное письмо и пунктуация (ВПР 2 класс, № 1)',
    ruleExplanation:
      'Проверяем орфограммы и знаки препинания: в саду (сад), поймали (по́йманы), ежа (ЖИ-ШИ / ЧА-ЩА пиши с А), домой (дом), молока (моло́чный / словарное), Ёж (буква Ё и начало предложения), пить (мягкость согласного [т’]), кошка Мурка (клички животных пишутся с заглавной буквы), точки в конце предложений.',
    hint: 'Проверяй безударные гласные проверочными словами (сад, дом), не забудь букву Ё, заглавную букву в кличке кошки и точки в конце предложений.',
  },
  {
    id: 'g24-vpr-2-alphabet',
    type: 'word_order',
    mode: 'alphabet',
    difficulty: 'base',
    topicTag: 'ВПР · 2 класс',
    subtopic: 'Вариант 1',
    prompt:
      'Задание 2. Расставь данные слова в алфавитном порядке (нажимай на карточки снизу):',
    words: Array.of('Рывок', 'укроп', 'картина', 'ананас', 'цирк'),
    correctOrder: Array.of('ананас', 'картина', 'Рывок', 'укроп', 'цирк'),
    ruleTitle: 'Алфавитный порядок слов (ВПР 2 класс, № 2)',
    ruleExplanation:
      'Смотрим на первые буквы слов по алфавиту: А (ананас) → К (картина) → Р (Рывок) → У (укроп) → Ц (цирк).',
    hint: 'Вспомни порядок первых букв в алфавите: А, К, Р, У, Ц.',
  },
  {
    id: 'g24-vpr-3-voiced',
    type: 'multiple_choice',
    difficulty: 'base',
    topicTag: 'ВПР · 2 класс',
    subtopic: 'Вариант 1',
    prompt:
      'Задание 3. Отметь слова, в которых первая буква обозначает ЗВОНКИЙ согласный звук:',
    options: Array.of('Расчёска', 'привет', 'машина', 'табурет', 'щавель'),
    correctAnswer: Array.of(0, 2),
    ruleTitle: 'Звонкие и глухие согласные в начале слова (ВПР 2 класс, № 3)',
    ruleExplanation:
      'Верный ответ — «Расчёска» ([р] — звонкий непарный сонорный) и «машина» ([м] — звонкий непарный сонорный). В остальных словах первые звуки глухие: привет [п’], табурет [т], щавель [щ’].',
    hint: 'Приложи ладонь к горлу и произнеси первый звук каждого слова: если голосовые связки дрожат — звук звонкий.',
  },
  {
    id: 'g24-vpr-4-soft',
    type: 'multiple_choice',
    difficulty: 'base',
    topicTag: 'ВПР · 2 класс',
    subtopic: 'Вариант 1',
    prompt:
      'Задание 4. Отметь слова, в которых первая буква обозначает МЯГКИЙ согласный звук:',
    options: Array.of('Журнал', 'рейка', 'футбол', 'ласка', 'дятел'),
    correctAnswer: Array.of(1, 4),
    ruleTitle: 'Твёрдые и мягкие согласные (ВПР 2 класс, № 4)',
    ruleExplanation:
      'Верный ответ — «рейка» ([р’] — мягкий перед Е) и «дятел» ([д’] — мягкий перед Я). Звук [ж] всегда твёрдый, а в словах «футбол» [ф] и «ласка» [л] согласные твёрдые перед У и А.',
    hint: 'Гласные Е, Ё, И, Ю, Я смягчают стоящий перед ними согласный звук (кроме всегда твёрдых Ж, Ш, Ц).',
  },
  {
    id: 'g24-vpr-5-syllables',
    type: 'syllable_split',
    mode: 'syllables',
    difficulty: 'base',
    topicTag: 'ВПР · 2 класс',
    subtopic: 'Вариант 1',
    prompt:
      'Задание 5. Раздели слова на слоги. Используй вертикальную линию | (нажимай между буквами):',
    items: [
      { word: 'Рука', acceptedSplits: Array.of('Ру|ка'), displaySplit: 'Ру|ка' },
      { word: 'ёлка', acceptedSplits: Array.of('ёл|ка'), displaySplit: 'ёл|ка' },
      { word: 'туя', acceptedSplits: Array.of('ту|я'), displaySplit: 'ту|я' },
      { word: 'вишня', acceptedSplits: Array.of('виш|ня'), displaySplit: 'виш|ня' },
    ],
    ruleTitle: 'Деление слов на слоги (ВПР 2 класс, № 5)',
    ruleExplanation:
      'Сколько в слове гласных, столько и слогов: Ру|ка (2), ёл|ка (2), ту|я (2), виш|ня (2). Помни: делить на слоги можно даже слово «ту|я», хотя переносить его нельзя!',
    hint: 'Посчитай гласные в каждом слове: в каждом из этих четырёх слов ровно 2 слога.',
  },
  {
    id: 'g24-vpr-6-hyphenation',
    type: 'syllable_split',
    mode: 'hyphenation',
    difficulty: 'base',
    topicTag: 'ВПР · 2 класс',
    subtopic: 'Вариант 1',
    prompt:
      'Задание 6. Раздели для переноса чёрточкой - только те слова, которые можно перенести (а для слова, которое переносить нельзя, нажми кнопку «Нельзя переносить»):',
    items: [
      {
        word: 'Пряник',
        acceptedSplits: Array.of('Пря-ник'),
        displaySplit: 'Пря-ник',
      },
      {
        word: 'шея',
        acceptedSplits: Array.of('NO_SPLIT'),
        displaySplit: 'нельзя переносить',
      },
      {
        word: 'мячик',
        acceptedSplits: Array.of('мя-чик'),
        displaySplit: 'мя-чик',
      },
      {
        word: 'воробей',
        acceptedSplits: Array.of('во-ро-бей', 'воро-бей', 'во-робей'),
        displaySplit: 'во-ро-бей (или воро-бей)',
      },
    ],
    ruleTitle: 'Правила переноса слов (ВПР 2 класс, № 6)',
    ruleExplanation:
      'Перенести можно слова: Пря-ник, мя-чик, во-ро-бей (или воро-бей). Слово «шея» переносить НЕЛЬЗЯ, так как одну букву («я») нельзя оставлять на строке или переносить на другую строку.',
    hint: 'Одну букву нельзя ни оставлять на строчке, ни переносить — найди такое слово и нажми для него «Нельзя переносить».',
  },
  {
    id: 'g24-vpr-7-sentence',
    type: 'word_order',
    mode: 'sentence',
    difficulty: 'base',
    topicTag: 'ВПР · 2 класс',
    subtopic: 'Вариант 1',
    prompt:
      'Задание 7. Составь предложение из данных слов (нажимай на карточки по порядку):',
    words: Array.of('по', 'зайчики', 'стеклу', 'прыгали', 'солнечные'),
    correctOrder: Array.of('солнечные', 'зайчики', 'прыгали', 'по', 'стеклу'),
    acceptedOrders: [
      Array.of('по', 'стеклу', 'прыгали', 'солнечные', 'зайчики'),
    ],
    ruleTitle: 'Составление предложения из слов (ВПР 2 класс, № 7)',
    ruleExplanation:
      'Из слов получается предложение: «Солнечные зайчики прыгали по стеклу.» Начало предложения пишется с заглавной буквы, в конце ставится точка.',
    hint: 'Найди, о ком или о чём говорится в предложении («солнечные зайчики») и что они делали («прыгали по стеклу»).',
  },
];

export const grades2to4ExtraQuestions: Array<
  QuizQuestion | WordInputQuestion | MorphemeQuestion
> = [];

export const grades2to4Modules: TaskModule[] = [
  ...grades2to8Modules.map((mod) => {
    if (mod.id === 'g24-morphemes') {
      return {
        ...mod,
        questions: grades2to4MorphemeQuestions,
      };
    }
    return mod;
  }),
  {
    id: 'g24-vpr-2',
    title: 'ВПР · 2 класс',
    subtitle:
      'Интерактивный вариант ВПР: орфограммы в тексте, алфавит, звуки, слоги, перенос и предложение',
    engineType: 'mixed',
    sessionSize: 7,
    questions: grades2to4VprQuestions,
  },
];


