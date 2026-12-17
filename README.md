# Joshua James — short-form video portfolio

A dark, full-bleed portfolio built around a mirrored 3D "image stream" hero:
TikTok covers fly outward from the vanishing point, and **every slide is a
button** — click one and it plays in a 9:16 lightbox.

## Stack

Vite · React 19 · TypeScript · Tailwind CSS v4, with GSAP (ScrollTrigger) and
Lenis driving the scroll-linked scenes.

## Run it

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # static output in dist/
```

## Adding your own videos

Everything — hero corridor, work grid and player — is driven by one array in
`src/data/reels.ts`:

```ts
{
  id: "my-reel",                 // unique
  title: "My Reel",
  poster: "/posters/my-reel.jpg",// vertical 9:16 cover frame
  alt: "Description of the cover",
  tiktokUrl: "https://www.tiktok.com/@handle/video/7300000000000000000",
  // videoSrc: "/videos/my-reel.mp4",  // optional self-hosted file
  client: "Brand",
  tags: ["Edit", "Colour"],
}
```

- `tiktokUrl` is played through TikTok's official embed (`/embed/v2/<id>`) and
  also powers the "Open on TikTok" link.
- `videoSrc` takes priority when set, so you can serve an mp4 for a faster,
  chrome-free player and still link out to TikTok.
- Drop posters in `public/` and reference them as `/posters/....jpg`.

## The arrival scene

The opening in `src/components/ArrivalScene.tsx` pins the tunnel, portrait and name
to the same GSAP timeline. The desktop renderer in `src/lib/arrival-frames.ts`
streams one MJPEG file, keeps a small window of decoded frames around the
playhead and blends adjacent frames during slow scrolling. It releases the
decoded frames when the scene leaves. The source is 121 frames at 1280×720.
If replacing it with different footage, update COUNT and the canvas dimensions.

Use the all-keyframe `public/videos/identity-arrival.mp4` as the master.
Regenerate from the project root with FFmpeg. The MJPEG reader expects raw
concatenated JPEG frames with no embedded thumbnails.

```bash
source_clip=public/videos/identity-arrival.mp4
detail='unsharp=5:5:0.55:3:3:0,eq=contrast=1.02:gamma=1.05'
ffmpeg -i "$source_clip" -an -vf "$detail" -pix_fmt yuvj420p -q:v 3 -f mjpeg public/videos/arrival-frames.mjpg
ffmpeg -i "$source_clip" -an -vf "$detail" -c:v libx264 -crf 24 -preset slow -pix_fmt yuv420p -movflags +faststart public/videos/identity-arrival-lite.mp4
ffmpeg -i public/videos/arrival-frames.mjpg -frames:v 1 -c:v copy public/images/identity-arrival-first.jpg
ffmpeg -sseof -0.04 -i "$source_clip" -vf "$detail" -frames:v 1 -q:v 3 public/images/identity-arrival-poster.jpg
```

The desktop MP4 and WebM are fallback sources for native seeking. Keep
every frame a keyframe when replacing them. Touch devices play the lite MP4
or WebM once. Reduced-motion visitors see the final poster without video.

## Notes

- The hero pauses while the pointer is over it (or a slide has keyboard focus),
  so slides are easy to hit.
- Slides are real `<button>`s: tab-navigable, with visible focus rings.
- The lightbox supports `←` / `→` to move between reels and `Esc` to close.
- `prefers-reduced-motion` freezes the stream instead of animating it.
