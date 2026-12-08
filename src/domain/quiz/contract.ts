export const quizAlgorithm = "eisena-quiz-v1";
export const quizRange = { min: 1, max: 60 } as const;
export const quizQuestionCount = 6;

const uint32Size = 0x1_0000_0000;

export function unbiasedIndex(word: number, size: number): number | null {
  if (!Number.isInteger(word) || word < 0 || word >= uint32Size) {
    throw new Error("Invalid unsigned 32-bit word");
  }
  const limit = uint32Size - (uint32Size % size);
  return word < limit ? word % size : null;
}
