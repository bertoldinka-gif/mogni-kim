import {
  PhoneticParsingQuestion,
  QuizQuestion,
  TaskModule,
  WordInputQuestion,
} from '../../types/platform';
import { phoneticParsingQuestions } from '../parsingData';
import { textClozeQuestions5to6 } from '../textClozeData';
import {
  grades2to8Modules,
  grades5to6MorphemeQuestions,
  grades5to6PrePriQuestions,
  grades5to6PunctuationQuestions,
} from './grades2to8';

export { grades5to6MorphemeQuestions };

export const grades5to6ExtraQuestions: Array<
  QuizQuestion | WordInputQuestion
> = [export const grades5to6ExtraQuestions: Array<
  QuizQuestion | WordInputQuestion
> = [
  {
    id: 'g56-orth-test-1',
    type: 'single_choice',
    difficulty: 'base',
    topicTag: 'Орфография · 5–6 кл.',
    subtopic: 'Корни с чередованием',
    prompt: 'Укажите ряд, во всех словах которого пропущена буква А:',
    options: [
      'прик..снуться, р..сток, предл..гать',
      'выр..стить, сл..гаемое, к..сательная',
      'оз..рение, выг..реть, отр..сль',
      'пол..жение, р..стительность, прил..гательное',
    ],
    correctAnswer: 1,
    ruleTitle: 'Чередование гласных в корнях -раст-/-ращ-/-рос-, -лаг-/-лож-, -кас-/-кос-',
    ruleExplanation:
      'Верный ответ — 2: вырАстить (перед Щ пишется А), слАгаемое (перед Г пишется А), кАсательная (после корня есть суффикс -а-). В остальных рядах есть слова с О (прикОснуться, рОсток, выгОреть, полОжение).',
    hint: 'Вспомните исключения из правила о корнях -раст-/-ращ-/-рос-: «росток, ростовщик, Ростов, Ростислав, отрасль».',
  },
  {
    id: 'g56-orth-test-2',
    type: 'single_choice',
    difficulty: 'base',
    topicTag: 'Орфография · 5–6 кл.',
    subtopic: 'Корни с чередованием',
    prompt: 'Укажите слово, в котором на месте пропуска пишется буква И:',
    options: [
      'зап..реть дверь',
      'расст..лить скатерть',
      'б..рётся за дело',
      'соб..рать гербарий',
    ],
    correctAnswer: 3,
    ruleTitle: 'Чередование гласных Е–И в корнях с суффиксом -а-',
    ruleExplanation:
      'В корнях -бер-/-бир-, -пер-/-пир-, -стел-/-стил- пишется буква И, если сразу за корнем следует суффикс -а- («собИрать», но «запЕреть», «расстЕлить», «бЕрётся»).',
    hint: 'Проверьте, есть ли сразу после корня суффикс -а- (правило «ослика ИА»).',
  },
  {
    id: 'g56-orth-test-3',
    type: 'single_choice',
    difficulty: 'base',
    topicTag: 'Орфография · 5–6 кл.',
    subtopic: 'Приставки',
    prompt: 'Укажите ряд, во всех словах которого на месте пропуска пишется буква З:',
    options: [
      'ра..будить, и..бежать, бе..шумный',
      'в..лететь, бе..жалостный, ра..дать',
      '..делать, бе..граничный, и..чезнуть',
      'во..кликнуть, ра..цвет, бе..вкусный',
    ],
    correctAnswer: 1,
    ruleTitle: 'Правописание приставок на -з/-с',
    ruleExplanation:
      'Верный ответ — 2: вЗлететь (перед звонким [л]), беЗжалостный (перед звонким [ж]), раЗдать (перед звонким [д]). В слове «сделать» приставка С- неизменяемая.',
    hint: 'Посмотрите на первый согласный корня: перед звонкими пишется З, перед глухими — С.',
  },
  {
    id: 'g56-orth-test-4',
    type: 'single_choice',
    difficulty: 'medium',
    topicTag: 'Орфография · 5–6 кл.',
    subtopic: 'Приставки',
    prompt: 'Укажите слово, в котором пишется приставка ПРЕ-:',
    options: [
      'пр..школьный участок',
      'пр..клеить марку',
      'пр..мудрый пескарь',
      'пр..открыть окно',
    ],
    correctAnswer: 2,
    ruleTitle: 'Правописание приставок пре- и при-',
    ruleExplanation:
      'В слове «прЕмудрый» приставка ПРЕ- имеет значение высокой степени качества (= «очень мудрый»). В остальных словах приставка ПРИ- обозначает близость («пришкольный»), присоединение («приклеить») и неполноту действия («приоткрыть»).',
    hint: 'Попробуйте заменить приставку словом «очень» или «пере-».',
  },
  {
    id: 'g56-orth-test-5',
    type: 'single_choice',
    difficulty: 'base',
    topicTag: 'Орфография · 5–6 кл.',
    subtopic: 'О/Ё после шипящих и И/Ы после Ц',
    prompt: 'Укажите слово, в котором после шипящего пишется буква О:',
    options: [
      'ш..пот листьев',
      'ж..лтый одуванчик',
      'ш..рох в траве',
      'ч..рный грач',
    ],
    correctAnswer: 2,
    ruleTitle: 'Буквы О и Ё после шипящих в корне слова',
    ruleExplanation:
      'В слове «шОрох» после шипящего под ударением пишется буква О, так как к нему нельзя подобрать однокоренное слово с гласной Е (в отличие от «шёпот» — шептать, «жёлтый» — желтеть, «чёрный» — чернеть).',
    hint: 'Подберите однокоренное слово с буквой Е: если его нет — в корне пишется О.',
  },
  {
    id: 'g56-orth-test-6',
    type: 'single_choice',
    difficulty: 'base',
    topicTag: 'Орфография · 5–6 кл.',
    subtopic: 'О/Ё после шипящих и И/Ы после Ц',
    prompt: 'Укажите слово, в котором после Ц пишется буква Ы:',
    options: [
      'ц..рковой артист',
      'акац..я цветёт',
      'на ц..почках',
      'панц..рь черепахи',
    ],
    correctAnswer: 2,
    ruleTitle: 'Буквы И и Ы после Ц',
    ruleExplanation:
      'Слово «на цЫпочках» входит в число слов-исключений, в корне которых после Ц пишется буква Ы («цыган, цыплёнок, на цыпочках, цыц»). В остальных словах после Ц пишется буква И.',
    hint: 'Вспомните предложение-подсказку для исключений в корне: «Цыган на цыпочках цыплёнку цыкнул: цыц!».',
  },
  {
    id: 'g56-orth-test-7',
    type: 'single_choice',
    difficulty: 'medium',
    topicTag: 'Орфография · 5–6 кл.',
    subtopic: 'Окончания существительных',
    prompt: 'Укажите словосочетание, в котором в окончании существительного пишется буква И:',
    options: [
      'гулять по алле..',
      'подойти к сирен..',
      'рассказать о геро..',
      'находиться в деревн..',
    ],
    correctAnswer: 1,
    ruleTitle: 'Правописание безударных падежных окончаний существительных',
    ruleExplanation:
      'Слово «сирень» относится к 3-му склонению (женский род с Ь на конце), поэтому в дательном падеже («к чему?») имеет окончание -И («к сиренИ»). Остальные слова 1-го и 2-го склонений имеют окончание -Е («по аллеЕ», «о героЕ», «в деревнЕ»).',
    hint: 'Определите склонение каждого существительного и проверьте окончание ударным словом (например, «степь» для 3-го склонения).',
  },
  {
    id: 'g56-orth-test-8',
    type: 'single_choice',
    difficulty: 'medium',
    topicTag: 'Орфография · 5–6 кл.',
    subtopic: 'Окончания глаголов',
    prompt: 'Укажите глагол, в окончании которого пишется буква И:',
    options: [
      'он бор..тся за победу',
      'ветер колыш..т листву',
      'она кле..т конверт',
      'снег та..т на солнце',
    ],
    correctAnswer: 2,
    ruleTitle: 'Правописание безударных личных окончаний глаголов',
    ruleExplanation:
      'Глагол «клеить» оканчивается на -ить и относится ко II спряжению, поэтому в 3-м лице единственного числа пишется окончание -ИТ («клеИт»). Глаголы «бороться», «колыхать», «таять» относятся к I спряжению (окончание -ЕТ).',
    hint: 'Поставьте глагол в неопределённую форму (что делать?) и определите его спряжение.',
  },
  {
    id: 'g56-orth-test-9',
    type: 'single_choice',
    difficulty: 'base',
    topicTag: 'Орфография · 5–6 кл.',
    subtopic: 'Ь после шипящих',
    prompt: 'Укажите слово, в котором на конце после шипящего пишется мягкий знак (Ь):',
    options: [
      'душистый ландыш..',
      'много туч..',
      'тихая ноч..',
      'острый меч..',
    ],
    correctAnswer: 2,
    ruleTitle: 'Мягкий знак после шипящих на конце существительных',
    ruleExplanation:
      'Существительное «ночь» относится к 3-му склонению (женский род), поэтому после шипящего на конце пишется Ь. В существительных 2-го склонения мужского рода («ландыш», «меч») и 1-го склонения в родительном падеже («много туч») Ь не пишется.',
    hint: 'Мягкий знак после шипящих на конце существительных пишется только в 3-м склонении (женский род, ед. ч.).',
  },
  {
    id: 'g56-orth-test-10',
    type: 'single_choice',
    difficulty: 'medium',
    topicTag: 'Орфография · 5–6 кл.',
    subtopic: 'Правописание -тся и -ться',
    prompt: 'Укажите предложение, в котором в глаголе пишется мягкий знак (-ться):',
    options: [
      'Ребята любят купа..ся в тёплой речке.',
      'Скоро начнё..ся гроза.',
      'Туман стеле..ся над лугом.',
      'Ученик хорошо учи..ся в школе.',
    ],
    correctAnswer: 0,
    ruleTitle: 'Правописание -тся и -ться в глаголах',
    ruleExplanation:
      'В первом предложении глагол стоит в неопределённой форме: любят (что делать?) «купаться» — в вопросе есть Ь, значит и в глаголе пишется -ТЬСЯ. В остальных примерах глаголы в форме 3-го лица (что сделает? что делает?) пишутся без Ь.',
    hint: 'Задайте к глаголу вопрос: если в вопросе есть Ь («что делать? / что сделать?»), то он пишется и в глаголе.',
  },
];
];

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
export const grades5to6ExtraPhoneticParsingQuestions: PhoneticParsingQuestion[] = [
  {
    id: 'g56-parse-phon-1',
    type: 'parsing',
    mode: 'phonetic',
    difficulty: 'base',
    topicTag: 'Фонетика · 5 класс',
    subtopic: 'Фонетический разбор',
    prompt:
      'Вставьте пропущенную букву, укажите количество слогов, разделите слово на слоги и выполните фонетический разбор слова:',
    displayWord: 'оч..нь',
    missingLetter: 'е',
    fullWord: 'очень',
    expectedSyllableCount: 2,
    expectedSyllableDivision: 'о-чень',
    expectedLetterCount: 5,
    expectedSoundCount: 4,
    letterRows: [
      {
        letter: 'о',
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
        letter: 'е',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'и',
            soundType: 'vowel',
            stress: 'unstressed',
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
    ruleTitle: 'Фонетический разбор слова «очень»',
    ruleExplanation:
      'В слове «очень» 5 букв, 4 звука и 2 слога (о-чень). Согласный [ч\'] всегда глухой и всегда мягкий (непарный), после него в безударном положении буква «е» обозначает звук [и]. Мягкий знак звука не обозначает, но указывает на мягкость согласного [н\'].',
    hint: 'Мягкий знак звука не обозначает (0 звуков), а звук [ч\'] всегда глухой непарный и мягкий непарный.',
  },
  {
    id: 'g56-parse-phon-2',
    type: 'parsing',
    mode: 'phonetic',
    difficulty: 'base',
    topicTag: 'Фонетика · 5 класс',
    subtopic: 'Фонетический разбор',
    prompt:
      'Вставьте пропущенную букву, укажите количество слогов, разделите слово на слоги и выполните фонетический разбор слова:',
    displayWord: 'л..ния',
    missingLetter: 'и',
    fullWord: 'линия',
    expectedSyllableCount: 3,
    expectedSyllableDivision: 'ли-ни-я',
    expectedLetterCount: 5,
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
    ruleTitle: 'Фонетический разбор слова «линия»',
    ruleExplanation:
      'В слове «линия» 5 букв, 6 звуков и 3 слога (ли-ни-я). Буква «я» стоит после гласной «и», поэтому обозначает два звука: мягкий непарный звонкий согласный [й\'] и безударный гласный [а].',
    hint: 'Буква «я» после гласной распадается на два звука [й\'а].',
  },
  {
    id: 'g56-parse-phon-3',
    type: 'parsing',
    mode: 'phonetic',
    difficulty: 'base',
    topicTag: 'Фонетика · 5 класс',
    subtopic: 'Фонетический разбор',
    prompt:
      'Вставьте пропущенную букву, укажите количество слогов, разделите слово на слоги и выполните фонетический разбор слова:',
    displayWord: 'ло..ко',
    missingLetter: 'в',
    fullWord: 'ловко',
    expectedSyllableCount: 2,
    expectedSyllableDivision: 'лов-ко',
    expectedLetterCount: 5,
    expectedSoundCount: 5,
    letterRows: [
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
        letter: 'о',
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
        letter: 'в',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'ф',
            soundType: 'consonant',
            voicing: 'voiceless_paired',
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
    ],
    ruleTitle: 'Фонетический разбор слова «ловко»',
    ruleExplanation:
      'В слове «ловко» 5 букв, 5 звуков и 2 слога (лов-ко). Парный звонкий согласный «в» перед глухим «к» оглушается и произносится как глухой парный звук [ф]. Безударная гласная «о» на конце слова обозначает звук [а].',
    hint: 'Обратите внимание на оглушение согласного «в» перед глухим «к» ([ф]).',
  },
  {
    id: 'g56-parse-phon-4',
    type: 'parsing',
    mode: 'phonetic',
    difficulty: 'hard',
    topicTag: 'Фонетика · 5 класс',
    subtopic: 'Фонетический разбор',
    prompt:
      'Вставьте пропущенную букву, укажите количество слогов, разделите слово на слоги и выполните фонетический разбор слова:',
    displayWord: 'в..ровство',
    missingLetter: 'о',
    fullWord: 'воровство',
    expectedSyllableCount: 3,
    expectedSyllableDivision: 'во-ров-ство',
    expectedLetterCount: 9,
    expectedSoundCount: 9,
    letterRows: [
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
        letter: 'в',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'ф',
            soundType: 'consonant',
            voicing: 'voiceless_paired',
            hardness: 'hard_paired',
          },
        ],
      },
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
            expectedSound: 'о\u0301',
            soundType: 'vowel',
            stress: 'stressed',
          },
        ],
      },
    ],
    ruleTitle: 'Фонетический разбор слова «воровство»',
    ruleExplanation:
      'В слове «воровство» 9 букв, 9 звуков и 3 слога (во-ров-ство), ударение падает на последний слог. Две безударные буквы «о» обозначают звук [а], а вторая буква «в» перед глухим «с» оглушается в [ф]. Третья «в» стоит перед гласным, поэтому остаётся звонкой [в].',
    hint: 'Ударение падает на последний слог; проверьте, какая из букв «в» стоит перед глухим согласным.',
  },
    {
    id: 'g56-parse-phon-5',
    type: 'parsing',
    mode: 'phonetic',
    difficulty: 'base',
    topicTag: 'Фонетика · 5 класс',
    subtopic: 'Фонетический разбор',
    prompt:
      'Вставьте пропущенную букву, укажите количество слогов, разделите слово на слоги и выполните фонетический разбор слова:',
    displayWord: 'у..кий',
    missingLetter: 'з',
    fullWord: 'узкий',
    expectedSyllableCount: 2,
    expectedSyllableDivision: 'уз-кий',
    expectedLetterCount: 5,
    expectedSoundCount: 5,
    letterRows: [
      {
        letter: 'у',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'у\u0301',
            soundType: 'vowel',
            stress: 'stressed',
          },
        ],
      },
      {
        letter: 'з',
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
    ],
    ruleTitle: 'Фонетический разбор слова «узкий»',
    ruleExplanation:
      "В слове «узкий» 5 букв, 5 звуков и 2 слога (уз-кий). Парный звонкий согласный «з» перед глухим «к» оглушается в [с]. Согласный [к'] мягкий перед гласным «и», а [й'] — всегда звонкий непарный и всегда мягкий непарный.",
    hint: "Звонкий согласный «з» перед глухим «к» оглушается в [с].",
  },
  {
    id: 'g56-parse-phon-6',
    type: 'parsing',
    mode: 'phonetic',
    difficulty: 'hard',
    topicTag: 'Фонетика · 5 класс',
    subtopic: 'Фонетический разбор',
    prompt:
      'Вставьте пропущенную букву, укажите количество слогов, разделите слово на слоги и выполните фонетический разбор слова:',
    displayWord: 'по..полье',
    missingLetter: 'д',
    fullWord: 'подполье',
    expectedSyllableCount: 3,
    expectedSyllableDivision: 'под-по-лье',
    expectedLetterCount: 8,
    expectedSoundCount: 8,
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
        letter: 'д',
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
            expectedSound: "л'",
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
    ruleTitle: 'Фонетический разбор слова «подполье»',
    ruleExplanation:
      "В слове «подполье» 8 букв, 8 звуков и 3 слога (под-по-лье). Звонкий согласный «д» в приставке перед глухим «п» оглушается в [т]. Разделительный Ь звука не обозначает (0 звуков), но буква «е» после него даёт два звука: [й'] и безударный [э].",
    hint: "Разделительный Ь даёт 0 звуков, а стоящая после него буква «е» — 2 звука ([й'э]).",
  },
  {
    id: 'g56-parse-phon-7',
    type: 'parsing',
    mode: 'phonetic',
    difficulty: 'base',
    topicTag: 'Фонетика · 5 класс',
    subtopic: 'Фонетический разбор',
    prompt:
      'Вставьте пропущенную букву, укажите количество слогов, разделите слово на слоги и выполните фонетический разбор слова:',
    displayWord: 'т..рся',
    missingLetter: 'ё',
    fullWord: 'тёрся',
    expectedSyllableCount: 2,
    expectedSyllableDivision: 'тёр-ся',
    expectedLetterCount: 5,
    expectedSoundCount: 5,
    letterRows: [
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
        letter: 'я',
        soundCount: 1,
        sounds: [
          {
            expectedSound: 'а',
            soundType: 'vowel',
            stress: 'unstressed',
          },
        ],
      },
    ],
    ruleTitle: 'Фонетический разбор слова «тёрся»',
    ruleExplanation:
      "В слове «тёрся» 5 букв, 5 звуков и 2 слога (тёр-ся). Буква «ё» после согласного «т» обозначает его мягкость [т'] и один ударный звук [о́], а буква «я» после согласного «с» обозначает его мягкость [с'] и один безударный звук [а].",
    hint: 'После мягких согласных буквы «ё» и «я» обозначают по одному гласному звуку ([о́] и [а]).',
  },
  {
    id: 'g56-parse-phon-8',
    type: 'parsing',
    mode: 'phonetic',
    difficulty: 'base',
    topicTag: 'Фонетика · 5 класс',
    subtopic: 'Фонетический разбор',
    prompt:
      'Вставьте пропущенную букву, укажите количество слогов, разделите слово на слоги и выполните фонетический разбор слова:',
    displayWord: 'пер..я',
    missingLetter: 'ь',
    fullWord: 'перья',
    expectedSyllableCount: 2,
    expectedSyllableDivision: 'пе-рья',
    expectedLetterCount: 5,
    expectedSoundCount: 5,
    letterRows: [
      {
        letter: 'п',
        soundCount: 1,
        sounds: [
          {
            expectedSound: "п'",
            soundType: 'consonant',
            voicing: 'voiceless_paired',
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
        letter: 'р',
        soundCount: 1,
        sounds: [
          {
            expectedSound: "р'",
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
    ruleTitle: 'Фонетический разбор слова «перья»',
    ruleExplanation:
      "В слове «перья» 5 букв, 5 звуков и 2 слога (пе-рья). Согласный [р'] мягкий перед разделительным Ь, сам Ь звука не обозначает (0 звуков), а буква «я» после разделительного Ь распадается на два звука: [й'] и безударный [а].",
    hint: "Разделительный Ь обозначает 0 звуков и смягчает предшествующий [р'], а буква «я» после него даёт 2 звука.",
  },
];

export const grades5to6Modules: TaskModule[] = [
  ...grades2to8Modules
    .filter((mod) => mod.id !== 'g-phonetics')
    .map((mod) => {
            if (mod.id === 'g-orthography') {
        return {
          ...mod,
          engineType: 'mixed',
          subtitle:
            'Орфограммы 5–6 классов: корни с чередованием, приставки, О/Ё после шипящих и окончания',
          questions: [
            ...grades5to6ExtraQuestions,
            ...grades2to8Modules[0].questions,
          ],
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
          questions: textClozeQuestions5to6,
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
      ...grades5to6ExtraPhoneticParsingQuestions,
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
