"use strict";

const portraits = [
  {
    base: "#f0c7b0", dark: "#6e301e", shade: "#a9472d", mid: "#d77651", light: "#ffe6ce",
    body: "M74 401 Q100 332 174 314 L195 285 H299 L322 316 Q406 334 428 401Z",
    head: "M174 302 L157 257 L126 246 L128 177 L150 157 Q153 106 191 78 L233 57 L285 64 L324 93 L343 141 L359 171 L348 203 L328 216 L323 268 L300 306Z",
    face: "M193 240 L192 153 L224 112 L271 96 L309 110 L336 149 L325 178 L306 192 L304 241 L279 272 L222 279Z",
    depth: "M126 246 L157 257 L174 302 L220 307 L205 272 L190 240 L191 152 L221 111 L269 96 L310 110 L324 93 L285 64 L233 57 L191 78 L158 115 L150 157 L128 177Z",
    details: "M145 177L175 170V229L144 223Z M202 142 L226 120 L260 108 M218 241 L234 255 L264 255 L286 239 M162 273L182 281 M286 115L314 128 M178 336 L217 361 L277 361 L311 337 M113 386 L150 352 M344 350 L385 377",
    visor: "M210 177 Q241 155 288 150 L325 150 L319 174 L297 189 Q247 198 210 194Z",
    glint: "M222 181 Q255 166 294 163 L308 163",
    collar: "M177 316 L221 303 H289 L320 320 L298 346 L247 361 L202 347Z",
    core: "M245 321 L257 330 L247 340 L233 330Z",
  },
  {
    base: "#c9dfcc", dark: "#234d43", shade: "#3c6959", mid: "#6a9a7d", light: "#edf4d5",
    body: "M56 407 L91 360 L160 333 L183 299 H319 L334 330 L412 356 L449 407Z",
    head: "M182 306 L150 280 L139 233 L113 218 L115 160 L143 139 L166 91 L206 58 L298 58 L339 93 L362 139 L389 160 L389 218 L365 235 L353 279 L322 306Z",
    face: "M181 154 L208 111 H297 L324 154 L343 185 L327 253 L298 285 H207 L177 252 L163 187Z",
    depth: "M113 218 L139 233 L150 280 L182 306 L211 306 L187 276 L177 252 L163 187 L181 154 L208 111 L229 58 L206 58 L166 91 L143 139 L115 160Z",
    details: "M128 174 L146 166 L145 210 L127 203Z M358 166 L376 174 L378 203 L358 211Z M184 147 L209 119 H297 L320 147 M205 247 H298 M219 257 H283 M232 268 H270 M98 391 L130 364 L167 356 M337 354 L379 364 L411 391 M172 365 L201 388 H301 L331 365",
    visor: "M181 165 L201 151 H302 L323 169 L316 209 L294 226 H209 L188 210Z",
    glint: "M214 175 L202 188 L214 201 M263 170 L244 205 M287 175 L300 188 L287 201",
    collar: "M180 333 L213 308 H292 L324 334 L293 357 H212Z",
    core: "M232 322 H272 V341 H232Z",
  },
  {
    base: "#d9d1e6", dark: "#463557", shade: "#655178", mid: "#9c84b3", light: "#f6eaf4",
    body: "M78 407 Q116 360 171 334 L196 298 L302 295 L332 324 Q395 337 432 394Z",
    head: "M175 299 L152 266 L147 227 L124 210 L127 165 L150 132 L167 96 L209 62 L269 50 L317 69 L351 105 L363 155 L351 195 L339 224 L326 260 L286 306 L225 318Z",
    face: "M183 236 L175 176 L202 124 L255 87 L309 95 L337 129 L344 170 L326 209 L312 247 L283 279 L236 291 L205 275Z",
    depth: "M124 210 L147 227 L152 266 L175 299 L225 318 L241 306 L207 276 L183 236 L175 176 L202 124 L255 87 L309 95 L337 129 L351 105 L317 69 L269 50 L209 62 L167 96 L150 132 L127 165Z",
    details: "M157 159 L164 203 L150 215 L134 202 L137 179Z M182 153 L212 122 L252 96 M215 270 L236 279 L266 270 M277 252 L296 234 M175 341 L204 358 L261 371 L322 340 M117 391 L157 361 M331 355L395 383",
    visor: "M187 189 Q226 147 275 137 Q317 129 341 153 Q324 195 281 213 Q234 232 187 189Z",
    glint: "M263 155 Q288 164 300 180 Q285 186 270 205 Q259 190 238 186 Q253 174 263 155Z",
    collar: "M191 315 L225 300 L296 291 L326 324 L302 343 L260 352 L215 344Z",
    core: "M254 314 L270 324 L255 338 L239 331Z",
  },
];

function drawPortrait(canvas, index) {
  const ctx = canvas.getContext("2d");
  const colors = portraits[index];
  const paint = (path, fill, line = colors.dark, width = 2.6) => {
    const shape = new Path2D(path);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(shape);
    }
    if (line) {
      ctx.lineWidth = width;
      ctx.strokeStyle = line;
      ctx.stroke(shape);
    }
  };
  const ellipse = (x, y, rx, ry, angle) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, 2 * Math.PI);
    ctx.stroke();
  };

  ctx.setTransform(canvas.width / 504, 0, 0, canvas.height / 440, 0, 0);
  ctx.fillStyle = colors.base;
  ctx.fillRect(0, 0, 504, 440);
  ctx.save();
  ctx.globalAlpha = .22;
  ctx.strokeStyle = colors.dark;
  ctx.lineWidth = 1;
  for (let y = 37; y < 420; y += 13) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(504, y);
    ctx.stroke();
  }
  ctx.globalAlpha = .64;
  for (const size of [129, 157, 182]) {
    ellipse(252, 205, size, size * .91, 0);
  }
  ctx.globalAlpha = .72;
  ctx.setLineDash([3, 7]);
  ellipse(252, 205, 216, 66, [-.35, .32, -.24][index]);
  ctx.setLineDash([]);
  ctx.restore();

  for (const [x, y, r] of [[66, 158, 15], [441, 125, 13], [407, 269, 9], [97, 285, 7]]) {
    paint(`M${x-r} ${y}H${x+r} M${x} ${y-r}V${y+r}`, null, colors.dark, 1.45);
    paint(`M${x} ${y-r*.55} L${x+r*.55} ${y} L${x} ${y+r*.55} L${x-r*.55} ${y}Z`, colors.light, colors.dark, 1);
  }
  ctx.save();
  ctx.translate(12, 12);
  ctx.globalAlpha = .44;
  paint(colors.body, colors.shade, colors.shade, 1);
  paint(colors.head, colors.shade, colors.shade, 1);
  ctx.restore();

  const body = ctx.createLinearGradient(95, 350, 370, 420);
  body.addColorStop(0, colors.dark);
  body.addColorStop(.43, colors.mid);
  body.addColorStop(.57, colors.shade);
  body.addColorStop(1, colors.dark);
  paint(colors.body, body, colors.dark, 4);

  const enamel = ctx.createLinearGradient(129, 255, 331, 105);
  enamel.addColorStop(0, colors.shade);
  enamel.addColorStop(.7, colors.mid);
  enamel.addColorStop(1, colors.light);
  paint(colors.head, enamel, colors.dark, 3.8);
  paint(colors.depth, colors.shade);
  paint(colors.face, enamel);
  paint(colors.collar, colors.mid);
  paint(colors.details, null, colors.light, 1.65);
  paint(colors.visor, colors.dark, colors.light, 2.3);
  paint(colors.glint, null, colors.light, 3.4);
  paint(colors.core, colors.light, colors.dark, 2);

  // 固定种子令印刷颗粒在页面和导出图里一致。
  let grain = 17329 + index;
  const noise = () => {
    grain = (1664525 * grain + 1013904223) >>> 0;
    return grain / 4294967296;
  };
  ctx.save();
  ctx.globalAlpha = .22;
  for (let i = 0; i < 9600; i += 1) {
    ctx.fillStyle = i % 3 ? colors.dark : colors.light;
    ctx.fillRect(noise() * 504, noise() * 440, .25 + noise() * 1.3, .35 + noise() * .7);
  }
  ctx.restore();
}

document.querySelectorAll("[data-portrait]").forEach((canvas) => {
  drawPortrait(canvas, Number(canvas.dataset.portrait));
});
