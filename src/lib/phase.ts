// Same mean synodic month and reference new moon used for the initial page paint.
export function lunarFrame(time: number) {
  return Math.round((((time - Date.UTC(2000, 0, 6, 18, 14)) / 2551442877) % 1) * 30) % 30;
}
