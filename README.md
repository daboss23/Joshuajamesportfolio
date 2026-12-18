# Joshua James — Meta ads and campaign results

The scroll-driven intro leads into image campaigns, video ads, a Meta Ads
Manager walkthrough, Joshua’s background, testimonials and contact.

## Stack

Vite · React 19 · TypeScript · Tailwind CSS v4, with GSAP (ScrollTrigger) and
Lenis driving the scroll-linked scenes.

## Run it

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # static output in dist/
```

## Campaigns

- The four image ads in `src/data/results.ts` link to full-size graphics.
- `src/components/VideoCampaign.tsx` pairs Switch Nutrition and Float Therapy
  with their respective results. Enter monetary inputs in cents. The Float Therapy
  player uses a 4:5 cut that ends before the branded closing slide.
- `src/components/CampaignClips.tsx` selects additional videos by ID from
  `src/data/reels.ts`. Only these clips appear in the player. Use
  `videoSrc` for a local file or `driveId` for a public Google Drive video.
- `src/components/AdsManagerVideo.tsx` handles the walkthrough and full-screen playback.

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
