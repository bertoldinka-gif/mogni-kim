import {
  QuizQuestion,
  TaskModule,
  WordInputQuestion,
} from '../../types/platform';
import {
  grades2to8Modules,
  grades5to8OrthographyQuestions,
  grades7to8PunctuationQuestions,
} from './grades2to8';

export const grades7to8ExtraOrthographyQuestions: Array<
  QuizQuestion | WordInputQuestion
> = [
  // Вставьте сюда 32 карточки МЦКО 8 класса по орфографии
];

export const grades7to8TextWorkQuestions: Array<
  QuizQuestion | WordInputQuestion
> = [
  // Вставьте сюда 9 карточек по тексту К.И. Чуковского с subtopic: 'Текст 1 · О Куприне'
];

export const grades7to8Modules: TaskModule[] = grades2to8Modules
  .filter((mod) => mod.id !== 'g24-morphemes')
  .map((mod) => {
    if (mod.id === 'g-orthography') {
      return {
        ...mod,
        engineType: 'mixed',
        subtitle:
          'Орфограммы 7–8 классов и МЦКО: причастия, деепричастия, наречия, предлоги, союзы, НЕ и Н/НН',
        questions: [
          ...grades5to8OrthographyQuestions,
          ...grades7to8ExtraOrthographyQuestions,
        ],
      };
    }
    if (mod.id === 'g-punctuation') {
      return {
        ...mod,
        subtitle:
          'Причастные и деепричастные обороты, вводные слова с интерактивным синтаксическим маркером',
        engineType: 'punctuation_input',
        sessionSize: 5,
        questions: grades7to8PunctuationQuestions,
      };
    }
    if (mod.id === 'g-text-work') {
      return {
        id: 'g-text-work',
        title: 'Работа с текстом',
        subtitle:
          'Комплексный анализ текста по формату МЦКО (8 класс): содержание, лексика, средства связи и синтаксис',
        engineType: 'mixed',
        sessionSize: 9,
        questions: grades7to8TextWorkQuestions,
      };
    }
    return mod;
  });

