import { quizQuestionCount, quizRange, unbiasedIndex } from "./contract";

export type Digest = (bytes: Uint8Array<ArrayBuffer>) => Promise<Uint8Array>;
const encoder = new TextEncoder();
const blockPrefix = encoder.encode("eisena.quiz.v1/block\0");

export function webSha256(
  subtle: Pick<SubtleCrypto, "digest"> | undefined,
): Digest {
  return async (bytes) => {
    if (!subtle) throw new Error("Web Crypto unavailable");
    return new Uint8Array(await subtle.digest("SHA-256", bytes));
  };
}

export async function deriveQuizNumbers(
  canonical: string,
  digest: Digest,
): Promise<number[]> {
  const seed = await digest(encoder.encode(canonical));
  if (seed.length !== 32) throw new Error("Invalid SHA-256 digest");

  const remaining = Array.from(
    { length: quizRange.max - quizRange.min + 1 },
    (_, index) => index + quizRange.min,
  );
  const result: number[] = [];
  const blockInput = new Uint8Array(blockPrefix.length + seed.length + 8);
  blockInput.set(blockPrefix);
  blockInput.set(seed, blockPrefix.length);
  const input = new DataView(blockInput.buffer);

  for (let counter = 0; counter < 32; counter++) {
    input.setBigUint64(blockInput.length - 8, BigInt(counter));
    const bytes = await digest(blockInput);
    if (bytes.length !== 32) throw new Error("Invalid SHA-256 block");
    const words = new DataView(
      bytes.buffer,
      bytes.byteOffset,
      bytes.byteLength,
    );
    for (let offset = 0; offset < bytes.length; offset += 4) {
      const index = unbiasedIndex(words.getUint32(offset), remaining.length);
      if (index === null) continue;
      result.push(remaining[index]!);
      remaining[index] = remaining[remaining.length - 1]!;
      remaining.pop();
      if (result.length === quizQuestionCount)
        return result.sort((a, b) => a - b);
    }
  }
  throw new Error("Quiz derivation exhausted");
}
