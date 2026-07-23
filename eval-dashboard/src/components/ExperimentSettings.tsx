import type { ExperimentSettings } from "../data/types";

interface ExperimentSettingsProps {
  settings: ExperimentSettings;
  reasoningEffort: string;
}

export function ExperimentSettingsSection({
  settings,
  reasoningEffort,
}: ExperimentSettingsProps) {
  return (
    <section id="settings" aria-labelledby="settings-title">
      <h2 id="settings-title">Experiment settings</h2>
      <div className="prose-block">
        <ul>
          <li>
            <strong>API method:</strong> {settings.apiMethod}
          </li>
          <li>
            <strong>Timeout:</strong> {settings.timeoutSeconds}s
          </li>
          <li>
            <strong>Reasoning effort:</strong> {reasoningEffort}
          </li>
          <li>
            <strong>Models:</strong> {settings.modelIds.join(", ")}
          </li>
        </ul>
      </div>
    </section>
  );
}
