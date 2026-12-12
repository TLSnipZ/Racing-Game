// Source pixels on the three 2172 × 724 cutouts. Length and tire radius
// are in the lab's existing drawing units. Neither enters the simulation.
export const profiles = {
  'pico-rs': { tail:161, nose:2028, ground:709, rear:434, front:1604, hub:560, rim:123,
    length:862, radius:69, spokes:6, lamp:413, color:'#ffc314' },
  'tora-85': { tail:51, nose:2126, ground:687, rear:479, front:1647, hub:510, rim:145,
    length:918, radius:78, spokes:5, lamp:346, color:'#13d8cb' },
  'rz-t': { tail:85, nose:2090, ground:682, rear:502, front:1689, hub:531, rim:124,
    length:983, radius:74, spokes:6, lamp:389, color:'#398dff' },
};
export type CarId = keyof typeof profiles;
export const carIds = Object.keys(profiles) as CarId[];
