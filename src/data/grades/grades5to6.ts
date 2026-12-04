import {
  QuizQuestion,
  TaskModule,
  WordInputQuestion,
} from '../../types/platform';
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

export const grades5to6Modules: TaskModule[] = [
  ...grades2to8Modules.map((mod) => {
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
    id: 'g6-pre-pri',
    title: 'Приставки ПРЕ- и ПРИ-',
    subtitle:
      'Значения приставок ПРИ- и ПРЕ- и слова-омофоны по контексту (6 класс)',
    engineType: 'fill_letter',
    sessionSize: 8,
    questions: grades5to6PrePriQuestions,
  },
];

