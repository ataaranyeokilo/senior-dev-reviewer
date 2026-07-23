interface SourceReferencesProps {
  paths: string[];
  note: string;
}

export function SourceReferences({ paths, note }: SourceReferencesProps) {
  return (
    <section id="sources" aria-labelledby="sources-title">
      <h2 id="sources-title">Repository sources</h2>
      <p className="lead">{note}</p>
      <ul className="source-list">
        {paths.map((path) => (
          <li key={path}>{path}</li>
        ))}
      </ul>
    </section>
  );
}
