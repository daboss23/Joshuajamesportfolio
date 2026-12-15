export function SplitHeading({ eyebrow, children }: { eyebrow: string; children: string }) {
  return (
    <div className="section-heading reveal">
      <p className="section-kicker"><span />{eyebrow}<span /></p>
      <h2 aria-label={children}>
        {children.split(" ").map((word, index) => (
          <span className="word-mask" key={`${word}-${index}`}>
            <span style={{ transitionDelay: `${index * 55}ms` }}>{word}&nbsp;</span>
          </span>
        ))}
      </h2>
    </div>
  );
}
