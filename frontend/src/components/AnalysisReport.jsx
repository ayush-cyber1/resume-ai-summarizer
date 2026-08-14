import ScoreDial from "./ScoreDial";

function Section({ title, children }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
      <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-muted mb-3">
        {title}
      </h3>
      {children}
    </div>
  );
}

export default function AnalysisReport({ analysis }) {
  if (!analysis) return null;
  const {
    overallScore,
    atsScore,
    atsVerdict,
    summary,
    strengths = [],
    weaknesses = [],
    atsIssues = [],
    structureFeedback,
    sectionBySection = [],
    keywordGaps = [],
    quickFixes = [],
    interviewReadiness,
  } = analysis;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-6">
        <div className="flex gap-6">
          <ScoreDial score={overallScore} label="Overall" />
          <ScoreDial score={atsScore} label="ATS friendly" />
        </div>
        <div className="text-center sm:text-left">
          <p className="text-sm font-medium text-accent mb-1">{atsVerdict}</p>
          <p className="text-sm text-ink leading-relaxed">{summary}</p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Section title="Strengths">
          <ul className="space-y-3">
            {strengths.map((s, i) => (
              <li key={i} className="text-sm">
                <p className="font-medium text-good">{s.title}</p>
                <p className="text-muted mt-0.5">{s.detail}</p>
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Weaknesses">
          <ul className="space-y-3">
            {weaknesses.map((w, i) => (
              <li key={i} className="text-sm">
                <p className="font-medium text-bad">{w.title}</p>
                <p className="text-muted mt-0.5">{w.detail}</p>
              </li>
            ))}
          </ul>
        </Section>
      </div>

      <Section title="Why it is / isn't ATS friendly">
        <ul className="space-y-3">
          {atsIssues.map((a, i) => (
            <li key={i} className="text-sm border-l-2 border-warn pl-3">
              <p className="font-medium text-ink">{a.issue}</p>
              <p className="text-muted mt-0.5">Fix: {a.fix}</p>
            </li>
          ))}
          {atsIssues.length === 0 && (
            <p className="text-sm text-muted">No major ATS parsing issues found.</p>
          )}
        </ul>
      </Section>

      {structureFeedback && (
        <Section title="Structure & formatting">
          <div className="flex items-start gap-4">
            <ScoreDial score={structureFeedback.score} size={72} stroke={7} />
            <p className="text-sm text-muted leading-relaxed">{structureFeedback.notes}</p>
          </div>
        </Section>
      )}

      {sectionBySection.length > 0 && (
        <Section title="Section by section">
          <ul className="space-y-3">
            {sectionBySection.map((s, i) => (
              <li key={i} className="text-sm">
                <p className="font-medium text-ink">{s.section}</p>
                <p className="text-muted mt-0.5">{s.feedback}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {keywordGaps.length > 0 && (
        <Section title="Missing / weak keywords">
          <div className="flex flex-wrap gap-2">
            {keywordGaps.map((k, i) => (
              <span
                key={i}
                className="text-xs font-medium px-2.5 py-1 rounded-full bg-bad/10 text-bad"
              >
                {k}
              </span>
            ))}
          </div>
        </Section>
      )}

      <Section title="Quick fixes, in priority order">
        <ol className="space-y-2">
          {quickFixes.map((q, i) => (
            <li key={i} className="text-sm flex gap-2">
              <span className="font-display font-semibold text-accent">{i + 1}.</span>
              <span className="text-ink">{q}</span>
            </li>
          ))}
        </ol>
      </Section>

      {interviewReadiness && (
        <div className="rounded-2xl border border-accent/30 bg-accent/5 p-4 sm:p-5">
          <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-accent mb-2">
            Interview readiness
          </h3>
          <p className="text-sm text-ink leading-relaxed">{interviewReadiness}</p>
        </div>
      )}
    </div>
  );
}
