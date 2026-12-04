import {
  MorphemeQuestion,
  QuizQuestion,
  TaskModule,
  WordInputQuestion,
} from '../../types/platform';
import {
  grades2to4MorphemeQuestions,
  grades2to8Modules,
} from './grades2to8';

export { grades2to4MorphemeQuestions };

export const grades2to4ExtraQuestions: Array<
  QuizQuestion | WordInputQuestion | MorphemeQuestion
> = [];

export const grades2to4Modules: TaskModule[] = grades2to8Modules.map((mod) => {
  if (mod.id === 'g24-morphemes') {
    return {
      ...mod,
      questions: grades2to4MorphemeQuestions,
    };
  }
  return mod;
});

