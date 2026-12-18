import { useEffect, useRef, useState, type FormEvent } from "react";
import { useSectionEffects } from "../lib/use-section-effects";
import { AdsManagerVideo } from "./AdsManagerVideo";
import { SplitHeading } from "./SplitHeading";
import { CampaignClips } from "./CampaignClips";
import { FloatTherapyCampaign, SwitchCampaign } from "./VideoCampaign";

const TOOLS = ["After Effects", "Premiere Pro", "DaVinci Resolve", "Blender", "Figma", "Photoshop"];

const PROCESS = [
  ["01", "Discover", "The audience, the ambition and the moment we need to earn."],
  ["02", "Shape", "References become a clear visual route and a tight edit plan."],
  ["03", "Build", "Edit, motion, grade and sound grow together — not in silos."],
  ["04", "Refine", "Precise feedback rounds tune every frame without sanding off the idea."],
  ["05", "Release", "Mastered, versioned and ready to land natively on every platform."],
] as const;

const STATS = [
  { value: 7, suffix: "+", label: "years shaping stories" },
  { value: 150, suffix: "+", label: "projects shipped" },
  { value: 12, suffix: "m+", label: "organic views" },
  { value: 24, suffix: "", label: "repeat partners" },
] as const;

const TESTIMONIALS = [
  ["Joshua found the pace we had been trying to describe in the very first cut. The final campaign felt unmistakably ours.", "Maya Chen", "Brand Director"],
  ["An editor with taste, but also the rare ability to make the process calm. Every decision had a reason behind it.", "Theo Martin", "Creative Producer"],
  ["Our strongest performing reel this year — and the one people kept sending back to us. That says everything.", "Sasha Reid", "Social Lead"],
] as const;

/**
 * Counts up to its value the first time it is scrolled into view, then stays
 * put — a number that re-rolls every time it passes the viewport reads as a
 * broken widget rather than a flourish.
 */
function CountUp({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(value);
      return;
    }

    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();

        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / 1400);
          // Ease-out quint: most of the distance early, so it lands rather
          // than crawls the last few digits.
          setShown(Math.round(value * (1 - Math.pow(1 - t, 5))));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <strong ref={ref}>
      {shown}
      {suffix}
    </strong>
  );
}

export function PortfolioSections() {
  const rootRef = useRef<HTMLDivElement>(null);
  useSectionEffects(rootRef);

  // Drive playback happens inside an iframe, so also pause native players
  // explicitly when a campaign clip opens.
  const pauseOtherVideos = (current?: EventTarget) => {
    rootRef.current?.querySelectorAll("video").forEach((video) => {
      if (video !== current && !video.paused) video.pause();
    });
  };

  const sendMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = encodeURIComponent(`Project enquiry — ${data.get("project") || "new project"}`);
    const body = encodeURIComponent(
      `Name: ${data.get("name")}\nEmail: ${data.get("email")}\nProject: ${data.get("project")}\nBudget: ${data.get("budget")}\n\n${data.get("message")}`,
    );
    window.location.href = `mailto:mindblastmarketing@gmail.com?subject=${subject}&body=${body}`;
  };

  return (
    <div ref={rootRef} className="portfolio-shell" onPlayCapture={(event) => pauseOtherVideos(event.target)}>
      <div className="ambient-orb ambient-orb--one" aria-hidden="true" />
      <div className="ambient-orb ambient-orb--two" aria-hidden="true" />

      <section id="selected-work" className="portfolio-section" aria-label="Video ads and results">
        <SplitHeading eyebrow="Meta campaigns">Video ads and results</SplitHeading>
        <div className="grid gap-12 md:gap-16">
          <SwitchCampaign />
          <FloatTherapyCampaign />
        </div>
        <CampaignClips onOpen={pauseOtherVideos} />
      </section>

      <section id="ads-manager" className="portfolio-section grid items-center gap-10 md:grid-cols-2 md:gap-[6vw]" aria-labelledby="manager-title">
        <div className="reveal">
          <p className="section-kicker section-kicker--left"><span />Campaign walkthrough</p>
          <h2 id="manager-title" className="about-title">Inside Meta<br /><em>Ads Manager</em></h2>
          <p className="body-copy">
            See how I compare spend, purchases and return on ad spend across ad sets.
            Open the recording full screen for a closer look.
          </p>
        </div>
        <div className="glass-panel about-visual reveal mx-auto w-full max-w-lg">
          <AdsManagerVideo />
        </div>
      </section>

      <section id="about" className="portfolio-section" aria-labelledby="about-title">
        <div className="grid items-center gap-10 md:grid-cols-2 md:gap-[6vw]">
          <div className="reveal">
            <p className="section-kicker section-kicker--left"><span />About me</p>
            <h2 id="about-title" className="about-title">I’m <em>Joshua.</em></h2>
            <p className="body-copy">
              I’m a Sydney-based editor and motion designer. I make image and video ads for Meta,
              then use campaign results to decide what to test in the next edit.
            </p>
            <a className="text-link" href="#contact">Let’s work together <span>↗</span></a>
          </div>

          <div className="stats-stack reveal" aria-label="Experience statistics">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <CountUp value={stat.value} suffix={stat.suffix} />
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        <details id="process" className="group mt-12 border-y border-white/15">
          <summary className="flex cursor-pointer items-center justify-between py-5 text-sm tracking-wide text-white/80">
            My process and tools
            <span className="text-2xl text-cyan-300 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
          </summary>
          <div className="process-line my-8">
            {PROCESS.map(([number, title, copy]) => (
              <article className="process-step" key={title}>
                <div className="process-dot"><span>{number}</span></div>
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>
          <div className="glass-panel tools-marquee">
            <div className="tools-track">
              {[...TOOLS, ...TOOLS].map((tool, index) => (
                <div className="tool-item" key={index} aria-hidden={index >= TOOLS.length}>
                  <span className="tool-glyph">{tool.slice(0, 2)}</span><span>{tool}</span>
                </div>
              ))}
            </div>
          </div>
        </details>
      </section>

      <section className="portfolio-section testimonial-section">
        <SplitHeading eyebrow="Testimonials">Kind words from clients</SplitHeading>
        <div className="testimonial-grid">
          {TESTIMONIALS.map(([quote, name, role], index) => (
            <figure className="glass-panel quote-card reveal" style={{ transitionDelay: `${index * 80}ms` }} key={name}>
              <span className="quote-mark">“</span>
              <blockquote>{quote}</blockquote>
              <figcaption>
                <span className="avatar">{name.split(" ").map((part) => part[0]).join("")}</span>
                <span><strong>{name}</strong><small>{role}</small></span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <footer id="contact" className="portfolio-contact">
        <section className="contact-section reveal" aria-labelledby="contact-title">
          <div className="contact-copy">
            <p className="section-kicker section-kicker--left"><span />Let’s work together</p>
            <h2 id="contact-title">Have a project<br /><em>in mind?</em></h2>
            <p>Let’s create something extraordinary. Tell me where you want to take it and I’ll bring the cut, movement and finish.</p>

            <div className="contact-details">
              <a href="mailto:mindblastmarketing@gmail.com"><span aria-hidden="true">✉</span><span><small>Email</small>mindblastmarketing@gmail.com</span></a>
              <div><span aria-hidden="true">⌖</span><span><small>Based in</small>Sydney, Australia — working worldwide</span></div>
            </div>

            <div className="contact-socials" aria-label="Social profiles">
              <a href="https://www.behance.net/" target="_blank" rel="noreferrer" aria-label="Behance">Be</a>
              <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer" aria-label="LinkedIn">in</a>
              <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram">ig</a>
              <a href="https://www.youtube.com/" target="_blank" rel="noreferrer" aria-label="YouTube">yt</a>
            </div>
          </div>

          <form className="contact-form" onSubmit={sendMessage}>
            <label><span>Your name</span><input name="name" required autoComplete="name" placeholder="Name" /></label>
            <label><span>Email address</span><input name="email" type="email" required autoComplete="email" placeholder="you@company.com" /></label>
            <label>
              <span>Project type</span>
              <select name="project" defaultValue="">
                <option value="" disabled>Select a project</option>
                <option>Short-form edit</option><option>Motion design</option><option>Social campaign</option><option>Creative direction</option><option>Other</option>
              </select>
            </label>
            <label>
              <span>Budget range</span>
              <select name="budget" defaultValue="">
                <option value="" disabled>Select a range</option>
                <option>Under $2k</option><option>$2k–$5k</option><option>$5k–$10k</option><option>$10k+</option>
              </select>
            </label>
            <label className="field-wide"><span>Tell me about your project</span><textarea name="message" required placeholder="A quick outline of the idea, timing and what success looks like." /></label>
            <button className="liquid-button field-wide" type="submit"><span>Send message</span><span>↗</span></button>
          </form>

          <div className="contact-visual" aria-hidden="true">
            <img src="/images/contact-portal.png" alt="" loading="lazy" decoding="async" />
            <div className="contact-visual-glow" />
            <p><span />Ideas become motion</p>
          </div>
        </section>

        <div className="portfolio-footer">
          <a href="#top" className="footer-brand">Joshua James<span>Motion &amp; edit</span></a>
          <p>© {new Date().getFullYear()} Joshua James. All rights reserved.</p>
          <div>
            <a href="#results">Image ads</a>
            <a href="#selected-work">Video ads</a>
            <a href="#ads-manager">Ads Manager</a>
            <a href="#about">About</a>
            <a href="#top">Back to top ↑</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
