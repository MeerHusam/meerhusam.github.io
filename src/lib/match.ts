/* Which ayah is being recited? Tilawa turns the voice into sounds, one letter each. Every new sound
   updates a score for each place in the Qur'an: how well what was heard fits if it ends there
   (Smith-Waterman, one column at a time). Ayaat close to the best score are still in the running. */

const LONG: Record<string, string> = { ā: "a", ī: "i", ū: "u" };
const PLAIN: Record<string, string> = { ɫ: "ل", ʀ: "ر", ŋ: "ن", ɱ: "م", Q: "ق", T: "ط", B: "ب", J: "ج", D: "د" };
const ISTIADHA = "ءaعūذuبiلāهiمiنaشaيطāنiرaجīم"; // "I seek refuge in Allah…", said before reciting

/** Heavy, light and nasal versions of a letter count as the same letter. */
export const plain = (sounds: string) => sounds.replace(/./gu, (c) => PLAIN[c] ?? c);

export type Look = {
  left: number[]; // ayaat still in the running
  best: number;
  second: number; // best score among the others
  head: number; // points that came from an opening formula, not from the ayah
  from: number; // where the best fit starts and ends, in sounds
  to: number;
};

/** `ayaat` is the Qur'an as sounds: a list of words for each ayah. */
export function matcher(ayaat: string[][]) {
  const starts: number[] = [];
  const wordEnds: number[][] = [];
  let sounds = "";
  for (const words of ayaat) {
    starts.push(sounds.length);
    wordEnds.push(words.map((word) => (sounds += word).length));
  }
  starts.push(sounds.length);
  const text = [...sounds, ...ISTIADHA];
  const n = text.length;

  const codes = new Map<string, number>();
  const code = (c: string) => codes.get(c) ?? (codes.set(c, codes.size), codes.size - 1);
  const letter = Uint8Array.from(text, code);
  const short = Uint8Array.from(text, (c) => code(LONG[c] ?? c));
  const opens = new Uint8Array(n);
  for (const s of starts) opens[s] = 1;

  let score = new Int16Array(n + 1), next = new Int16Array(n + 1);
  let from = new Int32Array(n + 1), nextFrom = new Int32Array(n + 1);
  let head = 0;

  return {
    hear(sound: string) {
      const c = plain(sound);
      const x = code(c), y = code(LONG[c] ?? c);
      // after the isti'adha or the basmala, any ayah may follow
      const formula = Math.max(score[n], score[n - 1], score[starts[1]], score[starts[1] - 1]);
      const after = formula > 24 ? formula - 4 : 0;
      head = Math.max(head, after);
      let left = 0, leftFrom = 0, prev = 0, prevFrom = 0;
      for (let j = 0; j < n; j++) {
        let v = prev, f = prev > 0 ? prevFrom : j;
        if (opens[j] && after > v) { v = after; f = j; }
        prev = score[j + 1]; prevFrom = from[j + 1];
        v += letter[j] === x ? 2 : short[j] === y ? 1 : -2;
        if (prev - 2 > v) { v = prev - 2; f = prevFrom; }
        if (left - 2 > v) { v = left - 2; f = leftFrom; }
        if (v <= 0) { v = 0; f = j + 1; }
        next[j + 1] = left = v; nextFrom[j + 1] = leftFrom = f;
      }
      [score, next, from, nextFrom] = [next, score, nextFrom, from];
    },

    look(): Look {
      const top = new Int16Array(ayaat.length);
      let best = 0, second = 0, to = 0;
      for (let a = 0; a < ayaat.length; a++) {
        for (let j = starts[a] + 1; j <= starts[a + 1]; j++) {
          if (score[j] <= top[a]) continue;
          if (from[j] < starts[a] && j - starts[a] < 8) continue; // has only just left the ayah before
          top[a] = score[j];
          if (score[j] > best) { best = score[j]; to = j; }
        }
      }
      const left: number[] = [];
      for (let a = 0; a < ayaat.length; a++) {
        if (top[a] >= best - 2) left.push(a);
        else if (top[a] > second) second = top[a];
      }
      return { left, best, second, head: best > head ? head : 0, from: from[to], to };
    },

    /** The ayah a place is in, and the words of it heard between two places. A word counts once it's whole,
        give or take its last vowel, which people drop when they pause. */
    words(from: number, to: number) {
      const ayah = starts.findLastIndex((s) => s < to);
      const ends = wordEnds[ayah];
      return { ayah, first: ends.findIndex((end) => from < end), last: ends.findLastIndex((end) => end <= to + 1) };
    },
  };
}

/** Sure enough to say which one it is? A pause means they've finished, so less will do. */
export const sure = ({ left, best, second, head, from, to }: Look, paused: boolean) =>
  left.length === 1 &&
  best - head >= (paused ? 14 : 20) &&
  best - second >= (paused ? 3 : 6) &&
  best - head >= (to - from) * 1.2; // most of the sounds fit, not a few here and there

/** Once the reader pauses, a lone candidate can still be below the confidence threshold. */
export function pausedResult(look: Look) {
  if (sure(look, true)) return "found";
  if (look.best < 14 || look.left.length > 400 || !look.left.length) return "lost";
  return look.left.length === 1 ? "possible" : "several";
}
