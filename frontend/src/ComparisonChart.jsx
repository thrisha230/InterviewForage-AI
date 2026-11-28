export function ComparisonChart({comparison, preview = false}) {
  const criteria = comparison.criteria ?? [];
  const findings = criteria.length ? criteria : (comparison.missing_code ?? []).map(explanation => ({
    requirement: '', status: 'missing', explanation,
  }));
  if (!findings.length) return null;
  const statuses = [
    ['met', 'Met'], ['partial', 'Partially met'], ['missing', 'Missing'], ['unclear', 'Unclear'],
  ];
  return <figure className="code-result-chart">
    <figcaption>{preview ? 'Submission vs. expected behavior' :
      criteria.length ? 'Requirement coverage' : 'Missing requirements identified by Gemini'}</figcaption>
    <p className="muted">Static comparison of the submitted code with the assigned requirements.</p>
    <div className="execution-outcomes" aria-hidden="true">
      {statuses.map(([status]) => <span key={status} className={`comparison-${status}`}
        style={{flexGrow: findings.filter(item => item.status === status).length}} />)}
    </div>
    {criteria.length > 0 && <ul className="comparison-counts">
      {statuses.map(([status, label]) => <li key={status}>
        {label} <strong>{findings.filter(item => item.status === status).length}</strong>
      </li>)}
    </ul>}
    <ul className="comparison-findings">
      {findings.map((item, index) => <li key={index}>
        <span className={`comparison-tag comparison-${item.status}`}>
          {statuses.find(([status]) => status === item.status)?.[1]}
        </span>
        <div>{item.requirement && <strong>{item.requirement}</strong>}<p>{item.explanation}</p></div>
      </li>)}
    </ul>
  </figure>;
}
