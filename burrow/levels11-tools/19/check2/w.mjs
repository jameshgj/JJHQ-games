export const plate = (x) => x <= 270 ? 290 : x <= 315.99 ? 290 + 2 * (x - 270) : 408;     // top of the chute's plate
export const zone = (b) => { const {x, y} = b;
  if (y > 655) return 'hollow'; if (y > 617) return 'last'; if (y > 575 && x < 229) return 'room';
  if (y > 409) return x < 339 ? 'shelf' : 'slope';
  if (x < 264) return y < 281 ? 'cave' : y <= 292 ? 'run' : 'pit';
  if (x < 316 && y <= plate(x) + 4) return 'chute'; return x < 315 ? 'under' : 'ledge'; };
