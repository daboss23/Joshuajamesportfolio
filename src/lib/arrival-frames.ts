/** A stream of independent, metadata-free JPEGs from FFmpeg's MJPEG muxer.
 * Start decoding as the first frames arrive, with one HTTP request for the clip. */
const COUNT = 121;
async function readFrames(signal: AbortSignal, append: (frame: Blob) => void) {
  const response = await fetch("/videos/arrival-frames.mjpg", { signal });
  if (!response.ok || !response.body) throw new Error("Missing arrival footage");
  const reader = response.body.getReader();
  let tail = new Uint8Array();
  let count = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    const data = new Uint8Array(tail.length + value.length);
    data.set(tail);
    data.set(value, tail.length);
    let start = 0;
    for (let i = Math.max(1, tail.length); i < data.length; i++) {
      if (data[i - 1] !== 0xff || data[i] !== 0xd9) continue;
      if (++count > COUNT) throw new Error("Unexpected arrival frame count");
      append(new Blob([data.subarray(start, i + 1)], { type: "image/jpeg" }));
      start = i + 1;
    }
    tail = data.slice(start);
    if (tail.length > 1024 * 1024) throw new Error("Invalid arrival frame");
  }
  if (count !== COUNT || tail.length) throw new Error("Incomplete arrival footage");
}

export function arrivalFrames(canvas: HTMLCanvasElement, fallback: () => void) {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx || typeof createImageBitmap !== "function") return null;
  const request = new AbortController();
  const frames: Blob[] = [];
  const cache = new Map<number, ImageBitmap>();
  const pending = new Set<number>();
  let target = 0;
  let direction = 1;
  let painted = -1;
  let active = true;

  function clear() {
    cache.forEach(frame => frame.close());
    cache.clear();
    painted = -1;
  }

  function dispose() {
    request.abort();
    clear();
    frames.length = 0;
    canvas.hidden = true;
  }

  function fail() {
    if (request.signal.aborted) return;
    dispose();
    fallback();
  }

  function draw(position: number) {
    if (!ctx || painted === position) return;
    const i = Math.floor(position);
    const a = cache.get(i);
    const b = cache.get(i + 1);
    if (!a || (position !== i && !b)) {
      // A fast flick can outrun the decoder. Advance to the closest ready
      // frame between the last paint and the target, never backtrack.
      let closest = painted;
      for (const frame of cache.keys()) {
        if (frame > Math.min(painted, position) && frame < Math.max(painted, position)) {
          if (Math.abs(position - frame) < Math.abs(position - closest)) closest = frame;
        }
      }
      if (closest !== painted) draw(closest);
      return;
    }

    ctx.drawImage(a, 0, 0);
    if (b && position !== i) {
      const mix = position - i;
      ctx.globalAlpha = mix * mix * (3 - 2 * mix);
      ctx.drawImage(b, 0, 0);
      ctx.globalAlpha = 1;
    }
    canvas.hidden = false;
    painted = position;
  }

  // Prioritise the current pair, then pre-decode in the direction of travel.
  // A full uncompressed sequence would take over 420 MiB at 720p.
  function update() {
    if (!active || request.signal.aborted) return;
    if (!frames.length) return;
    const position = Math.min(target, frames.length - 1);
    const centre = Math.round(position);
    draw(position);
    for (const [i, bitmap] of cache) {
      if (Math.abs(i - centre) > 6) {
        bitmap.close();
        cache.delete(i);
      }
    }
    const next = (i: number) => {
      if (!frames[i] || cache.has(i) || pending.has(i) || pending.size >= 3) return;
      pending.add(i);
      createImageBitmap(frames[i]).then(bitmap => {
        pending.delete(i);
        if (!active || request.signal.aborted) return bitmap.close();
        cache.set(i, bitmap);
        update();
      }).catch(fail);
    };
    next(Math.floor(position));
    next(Math.ceil(position));
    for (let d = 1; d <= 6 && pending.size < 3; d++) {
      next(centre + d * direction);
      if (d <= 2) next(centre - d * direction);
    }
  }

  void readFrames(request.signal, frame => {
    frames.push(frame);
    if (frames.length - 1 <= target + 7) update();
  }).catch(fail);

  return {
    seek(progress: number, settled = false) {
      const position = Math.min(1, Math.max(0, progress)) * (COUNT - 1);
      const next = settled ? Math.round(position) : position;
      if (target === next) return;
      direction = next > target ? 1 : -1;
      target = next;
      update();
    },
    setActive(visible: boolean) {
      active = visible;
      if (active) update();
      else clear();
    },
    dispose,
  };
}
