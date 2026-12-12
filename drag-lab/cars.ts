// Side profiles on a 128 × 40 grid, anchored at the front tire contact plane.
export function coupe(ctx: CanvasRenderingContext2D, turbo: boolean, meters: number) {
  const edge = turbo ? '#ffb085' : '#dcfbff';
  const base = turbo ? '#fe482a' : '#57e9fc';
  const shade = turbo ? '#aa1b23' : '#226690';
  const dark = '#09091a';
  function rect(color: string, x: number, y: number, w: number, h: number) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function fill(color: string, path: string) {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(path));
  }

  fill('#08071999', 'M-12 37L78 34L143 36L129 39H5Z');
  const beam = ctx.createLinearGradient(122, 18, 192, 18);
  beam.addColorStop(0, '#fff2bf88');
  beam.addColorStop(1, '#fff4bd00');
  ctx.fillStyle = beam;
  ctx.fill(new Path2D('M121 22L199 16V35L121 25Z'));
  const tail = ctx.createLinearGradient(-38, 0, 5, 0);
  tail.addColorStop(0, '#ff032100');
  tail.addColorStop(1, '#ff0321a0');
  ctx.fillStyle = tail;
  ctx.fillRect(-38, 19, 42, 4);

  fill(dark, 'M0 22L4 14L18 13L38 2L64 1L72 2L93 14L117 17L127 21L128 34L117 36H6L0 32Z');
  if (turbo) {
    fill(base, 'M4 17L22 13L38 4L46 2H68L75 4L94 15L114 17L124 20L126 32H1Z');
    fill('#100f2a', 'M24 14L41 4H68L75 6L90 15Z');
    fill('#594068', 'M29 13L42 5H49L45 13ZM51 5H68L74 7L83 14H49Z');
    fill('#201c3d', 'M34 14L44 9L46 14ZM50 14L50 10H54L57 7L60 8L61 12H68L69 8H73L80 14Z');
    fill('#fb977d', 'M69 4L76 5L93 14L89 13Z');
    fill(shade, 'M2 14H8L11 18H6ZM16 14H19L21 18H17Z');
    rect(base, -1, 12, 22, 2);
    rect(edge, -1, 12, 20, 0.8);
  } else {
    fill(base, 'M3 16L13 14L33 2H69L90 15L119 18L125 20V32H2Z');
    fill(dark, 'M15 15L34 3H68L89 16Z');
    fill('#39537a', 'M21 14L35 4H46L43 14ZM50 4H67L82 14H48Z');
    fill('#161731', 'M23 14L42 9V14ZM49 14V9H55L57 7H60L61 13H69L71 10L78 14Z');
    rect(dark, 0, 13, 14, 2);
    rect(edge, 32, 2, 36, 1);
  }
  fill(edge, 'M2 17L44 15L99 16L120 18L122 19L95 17H34Z');
  fill(shade, 'M2 22L125 21L126 33H3Z');
  rect(turbo ? '#ed3022' : '#40b4ce', 2, 23, 123, 6);
  rect(turbo ? '#511229' : dark, 2, 26, 123, turbo ? 1 : 7);
  rect(base, 4, 32, 122, 1);
  rect(dark, 41, 18, 6, 1.4);
  rect(dark, 79, 13, 5, 3);
  rect(edge, 79, 13, 4, 0.7);
  rect(shade, 39, 17, 0.7, 13);
  rect(shade, 79, 17, 0.7, 13);
  rect(dark, 0, 18, 12, 5);
  rect('#ff1747', 0, 18.5, 10, 3);
  rect('#ffbeb1', 0, 19, 7, 1);
  rect(dark, 114, 19, 12, 5);
  rect('#ffc051', 114, 20, 4, 3);
  rect('#ffffed', 118, 20, 8, 3);
  rect('#ffeb92', 121, 26, 5, 1.5);
  rect(dark, 116, 29, 11, 3);
  rect('#c2b5b4', 0, 31, 5, 2);
  rect('#18132c', 35, 33, 53, 2);
  for (const x of [23, 101]) {
    ctx.save();
    ctx.translate(x, 29);
    for (const [radius, color] of [[12, dark], [8, '#45445a'], [7, '#c9c4ca'], [6, '#282437']] as const) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.rotate(meters / 0.31);
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      rect('#9c98a7', -0.8, 0, 1.6, 6);
    }
    rect('#38304a', -1.5, -1.5, 3, 3);
    ctx.restore();
  }
}
