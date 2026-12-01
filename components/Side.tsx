type Example = { icon: string; title: string; text: string };
type Stat = { value: string; label: string };

type Props = { examples: Example[]; stats: Stat[]; keyLine: string; examplesTitle?: string };

/** The right-hand notes: examples, big numbers, and the one line to remember. */
export default function Side({ examples, stats, keyLine, examplesTitle = "Where you've met it" }: Props) {
  return (
    <aside className="side">
      <div className="card">
        <p className="label">{examplesTitle}</p>
        {examples.map((e) => (
          <div className="ex" key={e.title}>
            <span className="ic" aria-hidden="true">{e.icon}</span>
            <span><b>{e.title}</b> · {e.text}</span>
          </div>
        ))}
      </div>
      <div className="stats">
        {stats.map((s) => (
          <div className="stat" key={s.label}>
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </div>
        ))}
      </div>
      <div className="key">{keyLine}</div>
    </aside>
  );
}
