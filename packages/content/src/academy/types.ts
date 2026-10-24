/** A full academy course: chapters → lessons, each lesson written from the course dataset. */
export interface LessonSection {
  readonly heading: string;
  readonly paragraphs: readonly string[];
  readonly bullets?: readonly string[];
  readonly code?: { readonly language: string; readonly code: string };
}

export interface LessonQuiz {
  readonly prompt: string;
  readonly options: readonly string[];
  readonly answer_index: number;
  readonly why: string;
}

export interface AcademyLesson {
  readonly id: string;
  readonly title: string;
  readonly objective: string;
  readonly minutes: number;
  readonly sections: readonly LessonSection[];
  readonly key_points: readonly string[];
  readonly pitfalls: readonly string[];
  readonly pro_tip: string;
  readonly sources: readonly { readonly title: string; readonly url: string }[];
  readonly quiz: readonly LessonQuiz[];
  // optional new fields per Task 3
  readonly worked_examples?: readonly { title: string; body: string; code?: { language: string; code: string } }[];
  readonly try_it?: readonly { prompt: string; answer: string }[];
  readonly recap?: string;
  readonly next?: string;
  readonly concepts?: readonly string[];
}

export interface AcademyChapter {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly lessons: readonly AcademyLesson[];
}

export interface AcademyCourseContent {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly chapters: readonly AcademyChapter[];
}
