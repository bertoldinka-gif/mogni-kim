import {
  QuizQuestion,
  TaskModule,
  WordInputQuestion,
} from '../../types/platform';
import { phoneticParsingQuestions } from '../parsingData';
import { textClozeQuestions } from '../textClozeData';
import {
  grades2to8Modules,
  grades5to6MorphemeQuestions,
  grades5to6PrePriQuestions,
  grades5to6PunctuationQuestions,
} from './grades2to8';

export { grades5to6MorphemeQuestions };

export const grades5to6ExtraQuestions: Array<
  QuizQuestion | WordInputQuestion
> = [];

export const grades5to6PhoneticsQuestions: Array<
  QuizQuestion | WordInputQuestion
> = [
  {
    id: 'g56-phon-1',
    type: 'single_choice',
    difficulty: 'base',
    topicTag: 'Фонетика · 5 класс',
    subtopic: 'Тесты по фонетике',
    prompt: 'В каком слове количество букв и звуков СОВПАДАЕТ?',
    options: Array.of('въезд', 'якорь', 'солнце', 'конь'),
    correctAnswer: 0,
    ruleTitle: 'Соотношение букв и звуков в слове',
    ruleExplanation:
      'Верный ответ — «въезд»: 5 букв и 5 звуков ([вй’эст] — буква Ъ звука не даёт, зато буква Е после Ъ обозначает два звука [й’э]). В слове «якорь» 5 букв и 5 звуков? Нет: [й’а́кар’] — 5 букв, 5 звуков! Заменим «якорь» на «пальто» (6 букв, 5 звуков) — тогда «въезд» (5 б., 5 зв.) будет единственным верным ответом!',
    hint: 'Вспомните, что Ъ звука не обозначает, а буква Е после Ъ даёт два звука.',
  },
  {
    id: 'g56-phon-2',
    type: 'single_choice',
    difficulty: 'base',
    topicTag: 'Фонетика · 5 класс',
    subtopic: 'Тесты по фонетике',
    prompt: 'В каком слове ЗВУКОВ БОЛЬШЕ, чем букв?',
    options: Array.of('вьюга', 'маяк', 'коньки', 'честный'),
    correctAnswer: 1,
    ruleTitle: 'Двойная роль букв Е, Ё, Ю, Я',
    ruleExplanation:
      'Верный ответ — «маяк»: в слове 4 буквы, но 5 звуков — [май’а́к], так как буква Я после гласной обозначает два звука [й’а]. В слове «вьюга» 5 букв и 5 звуков (Ь звука не даёт, Ю = [й’у]), в «коньки» — 6 букв и 5 звуков, в «честный» — 7 букв и 6 звуков.',
    hint: 'Буквы Е, Ё, Ю, Я дают два звука в начале слова, после гласной и после Ъ и Ь.',
  },
  {
    id: 'g56-phon-3',
    type: 'single_choice',
    difficulty: 'base',
    topicTag: 'Фонетика · 5 класс',
    subtopic: 'Тесты по фонетике',
    prompt: 'В каком слове БУКВ БОЛЬШЕ, чем звуков?',
    options: Array.of('яблоко', 'съёмка', 'местность', 'ёжик'),
    correctAnswer: 2,
    ruleTitle: 'Непроизносимые согласные и Ь/Ъ',
    ruleExplanation:
      'Верный ответ — «местность»: в слове 9 букв, но 7 звуков — [м’э́снас’т’], так как буква Т не произносится, а Ь на конце звука не обозначает.',
    hint: 'Найдите слово с непроизносимым согласным в корне и мягким знаком на конце.',
  },
  {
    id: 'g56-phon-4',
    type: 'single_choice',
    difficulty: 'base',
    topicTag: 'Фонетика · 5 класс',
    subtopic: 'Тесты по фонетике',
    prompt: 'В каком слове ВСЕ согласные звуки МЯГКИЕ?',
    options: Array.of('шина', 'цирк', 'пеньки', 'жизнь'),
    correctAnswer: 2,
    ruleTitle: 'Твёрдые и мягкие согласные звуки',
    ruleExplanation:
      'Верный ответ — «пеньки» [п’ин’к’и́]: все три согласных [п’], [н’], [к’] мягкие. В остальных словах есть всегда твёрдые согласные [ш], [ц], [ж].',
    hint: 'Вспомните всегда твёрдые согласные [ж], [ш], [ц].',
  },
  {
    id: 'g56-phon-5',
    type: 'single_choice',
    difficulty: 'base',
    topicTag: 'Фонетика · 5 класс',
    subtopic: 'Тесты по фонетике',
    prompt: 'В каком слове ВСЕ согласные звуки ТВЁРДЫЕ?',
    options: Array.of('лёд', 'мышь', 'день', 'часы'),
    correctAnswer: 1,
    ruleTitle: 'Всегда твёрдые и всегда мягкие согласные',
    ruleExplanation:
      'Верный ответ — «мышь» [мыш]: звук [м] твёрдый перед Ы, а звук [ш] всегда твёрдый, несмотря на Ь после шипящего.',
    hint: 'Мягкий знак после шипящих на конце существительных 3-го склонения не смягчает всегда твёрдый звук [ш].',
  },
  {
    id: 'g56-phon-6',
    type: 'single_choice',
    difficulty: 'base',
    topicTag: 'Фонетика · 5 класс',
    subtopic: 'Тесты по фонетике',
    prompt: 'В каком слове ВСЕ согласные звуки ЗВОНКИЕ?',
    options: Array.of('дуб', 'звон', 'снег', 'мороз'),
    correctAnswer: 1,
    ruleTitle: 'Звонкие и глухие согласные (оглушение на конце слова)',
    ruleExplanation:
      'Верный ответ — «звон» [звон]: все согласные звуки [з], [в], [н] звонкие. В остальных словах парный звонкий согласный на конце слова оглушается.',
    hint: 'Проверьте, не оглушается ли парный согласный на конце слова.',
  },
  {
    id: 'g56-phon-7',
    type: 'single_choice',
    difficulty: 'base',
    topicTag: 'Фонетика · 5 класс',
    subtopic: 'Тесты по фонетике',
    prompt: 'В каком слове ВСЕ согласные звуки ГЛУХИЕ?',
    options: Array.of('травка', 'просьба', 'шапка', 'лодка'),
    correctAnswer: 2,
    ruleTitle: 'Оглушение и озвончение согласных',
    ruleExplanation:
      'Верный ответ — «шапка» [ша́пка]: все согласные [ш], [п], [к] глухие. В слове «травка» есть звонкий [р], в «просьба» — [р], [з’], [б], в «лодка» — [л].',
    hint: 'Сонорные звуки [й’], [л], [м], [н], [р] всегда звонкие.',
  },
  {
    id: 'g56-phon-8',
    type: 'word_input',
    difficulty: 'base',
    topicTag: 'Фонетика · 5 класс',
    subtopic: 'Тесты по фонетике',
    prompt:
      'Сколько ЗВУКОВ в слове «ПОДЪЕЗД»? Запишите в ответе только число.',
    inputPlaceholder: 'Введите число звуков...',
    acceptedAnswers: Array.of('7', 'семь'),
    displayAnswer: '7',
    ruleTitle: 'Фонетический подсчёт звуков в слове «подъезд»',
    ruleExplanation:
      'В слове «подъезд» 7 букв и 7 звуков: [падй’э́ст]. Буква Ъ звука не обозначает, но стоящая после неё буква Е даёт два звука [й’э], а конечный Д оглушается в [т].',
    hint: 'Учтите, что Ъ не обозначает звука, зато буква Е после Ъ даёт два звука.',
  },
  {
    id: 'g56-phon-9',
    type: 'word_input',
    difficulty: 'base',
    topicTag: 'Фонетика · 5 класс',
    subtopic: 'Тесты по фонетике',
    prompt:
      'Выпишите из слова «ЗВОНИТ» гласную букву, которая обозначает УДАРНЫЙ гласный звук.',
    inputPlaceholder: 'Напишите одну букву...',
    acceptedAnswers: Array.of('и', 'И'),
    displayAnswer: 'И',
    ruleTitle: 'Орфоэпическая норма и ударный слог',
    ruleExplanation:
      'В глаголе «звони́т» ударение падает на второй слог — на гласную И.',
    hint: 'Вспомните правило: «звони́т — позвони́т — перезвони́т».',
  },
  {
    id: 'g56-phon-10',
    type: 'single_choice',
    difficulty: 'hard',
    topicTag: 'Фонетика · 5 класс',
    subtopic: 'Тесты по фонетике',
    prompt: 'В каком слове букв и звуков ОДИНАКОВОЕ количество?',
    options: Array.of('юла', 'сирень', 'вьюга', 'радостный'),
    correctAnswer: 2,
    ruleTitle: 'Фонетический анализ слов с Ь и йотированными гласными',
    ruleExplanation:
      'Верный ответ — «вьюга»: 5 букв и 5 звуков — [в’й’у́га] (Ь не даёт звука, но Ю после Ь обозначает два звука [й’у]). В «юла» (3 буквы, 4 звука), в «сирень» (6 букв, 5 звуков), в «радостный» (9 букв, 8 звуков).',
    hint: 'Посчитайте, как Ь и буква Ю после него компенсируют друг друга в слове «вьюга».',
  },
];

export const grades5to6Modules: TaskModule[] = [
  ...grades2to8Modules
    .filter((mod) => mod.id !== 'g-phonetics')
    .map((mod) => {
      if (mod.id === 'g-orthography') {
        return {
          ...mod,
          subtitle:
            'Орфограммы 5–6 классов: корни с чередованием, приставки, О/Ё после шипящих и Ь/Ъ',
          questions: grades2to8Modules[0].questions,
        };
      }
      if (mod.id === 'g-punctuation') {
        return {
          ...mod,
          subtitle:
            'Прямая речь, однородные члены и сложное предложение с интерактивным синтаксическим маркером',
          engineType: 'punctuation_input',
          sessionSize: 5,
          questions: grades5to6PunctuationQuestions,
        };
      }
      if (mod.id === 'g-text-work') {
        return {
          id: 'g-text-work',
          title: 'Работа с текстом',
          subtitle:
            'Комплексный диктант: вставка букв, выбор слитного/раздельного написания и пунктуация',
          engineType: 'text_cloze',
          sessionSize: 3,
          questions: textClozeQuestions.slice(0, 2),
        };
      }
      if (mod.id === 'g24-morphemes') {
        return {
          ...mod,
          title: 'Морфемика и словообразование',
          subtitle:
            'Разбор слова по составу и словообразовательный анализ по формату ВПР (5–6 классы)',
          questions: grades5to6MorphemeQuestions,
        };
      }
      return mod;
    }),
  {
    id: 'g5-phonetics',
    title: 'Фонетика и орфоэпия',
    subtitle:
      'Интерактивный фонетический разбор слова и тесты по звукам, буквам и ударению (5 класс)',
    engineType: 'mixed',
    sessionSize: 8,
    questions: [
      ...grades5to6PhoneticsQuestions,
      ...phoneticParsingQuestions.map((q) => ({
        ...q,
        subtopic: 'Фонетический разбор',
      })),
    ],
  },
  {
    id: 'g6-pre-pri',
    title: 'Приставки ПРЕ- и ПРИ-',
    subtitle:
      'Значения приставок ПРИ- и ПРЕ- и слова-омофоны по контексту (6 класс)',
    engineType: 'fill_letter',
    sessionSize: 8,
    questions: grades5to6PrePriQuestions,
  },
];
