import {useEffect, useState} from 'react';
import {useParams} from 'react-router-dom';
import {FileText, Link2, MessageSquare, Sparkles, ThumbsUp, TriangleAlert} from 'lucide-react';
import {api, auth} from './api';
import {ComparisonChart} from './ComparisonChart';

export function AssessmentView({report}) {
  const {id} = useParams();
  const [feedback, setFeedback] = useState('Technical');
  const [shareStatus, setShareStatus] = useState('');
  const [transcript, setTranscript] = useState(undefined);
  const [transcriptError, setTranscriptError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    setTranscript(undefined);
    setTranscriptError(false);
    api.get(`/interviews/${id}/transcript`, {
      ...auth(sessionStorage.getItem('reviewer') ?? ''), signal: controller.signal,
    }).then(({data}) => {
      if (!controller.signal.aborted) setTranscript(data);
    }).catch(() => {
      if (!controller.signal.aborted) setTranscriptError(true);
    });
    return () => controller.abort();
  }, [id]);
  const feedbackText = {
    Technical: report.report_data?.technical_summary,
    Communication: report.report_data?.communication_summary,
    Overall: report.recommendation,
  };
  const score = report.overall_score == null ? null : Number(report.overall_score);
  const coverage = report.report_data?.coverage_percent;
  const gradedSkills = report.skill_scores.filter(skill => skill.score != null);
  const gradedWeight = gradedSkills.reduce((total, skill) => total + skill.weight, 0);
  const gradedAverage = gradedWeight
    ? gradedSkills.reduce((total, skill) => total + skill.score * skill.weight, 0) / gradedWeight
    : null;
  return <div className="assessment-content">
    {report.report_data?.assessment_source === 'static' &&
      <p role="status">{report.report_data.limitations[0]} This report uses static code analysis. Categories without enough evidence are marked Not scored.</p>}
    <div className="report-share actions">
      <button className="primary" type="button" onClick={async () => {
        try {
          await navigator.clipboard.writeText(new URL(`/review/${id}/assessment`, window.location.origin).href);
          setShareStatus('Reviewer-only link copied.');
        } catch {
          setShareStatus('Could not copy the link. Copy it from the address bar.');
        }
      }}><Link2 size={17} />Share Report</button>
      {shareStatus && <span role="status">{shareStatus}</span>}
    </div>
    <div className="chart-grid">
      <section className="card"><h2>Overall score</h2><div className="status-chart">
        <div className="score-ring" style={{background: `conic-gradient(#8854ff ${score ?? 0}%, #2d2d46 0%)`}}>
          <div><strong>{score === null ? '—' : `${score}%`}</strong><small>Overall score</small></div>
        </div>
        <div><p>{score === null ? 'Insufficient evidence for an overall score.' : 'Weighted interview assessment'}</p>
          {score === null && gradedAverage !== null && <p>Scored categories only: {Number(gradedAverage.toFixed(2))}%</p>}
          {typeof coverage === 'number' && <p className="muted">Evidence coverage: {coverage}%</p>}</div>
      </div></section>
      <section className="card"><h2>Category breakdown</h2>
        {report.skill_scores.map(skill => <div className="report-skill" key={skill.skill}>
          <span>{skill.skill}</span><div className="skill-track"><i style={{width: `${skill.score ?? 0}%`}} /></div>
          <strong>{skill.score == null ? '—' : `${skill.score}%`}</strong>
        </div>)}
      </section>
    </div>
    {report.report_data?.code_comparison && <ComparisonChart comparison={report.report_data.code_comparison} />}
    <div className="report-summary">
      <section className="card strength-card"><h2><ThumbsUp size={20} />Strengths</h2>
        {report.strengths?.length ? <ul>{report.strengths.map((text, index) => <li key={index}>{text}</li>)}</ul> : <p className="muted">No strengths recorded.</p>}
      </section>
      <section className="card improve-card"><h2><TriangleAlert size={20} />Areas for improvement</h2>
        {report.improvement_areas?.length ? <ul>{report.improvement_areas.map((text, index) => <li key={index}>{text}</li>)}</ul> : <p className="muted">No improvement areas recorded.</p>}
      </section>
      <section className="card recommendation-card"><h2><Sparkles size={20} />AI recommendation</h2>
        <p>{report.recommendation}</p><small>Advisory assessment for human review.</small>
      </section>
    </div>
    <div className="report-bottom"><section className="card"><h2><MessageSquare size={21} />Interview Feedback</h2>
      <div className="result-tabs" aria-label="Feedback sections">
        {Object.keys(feedbackText).map(label => <button type="button" key={label}
          aria-pressed={feedback === label} onClick={() => setFeedback(label)}>{label}</button>)}
      </div>
      <p>{feedbackText[feedback] || 'No feedback recorded for this section.'}</p>
      <details open><summary>Scores, explanations, and evidence</summary>
        {report.skill_scores.map(skill => <div className="score" key={skill.skill}>
          <b>{skill.skill}</b><strong>{skill.score == null ? 'Not scored' : `${skill.score}%`}</strong>
          <p>{skill.explanation || 'No explanation was recorded for this category.'}</p>
          {skill.evidence_ids?.length > 0 && <p className="report-evidence">Evidence: {skill.evidence_ids.join(', ')}</p>}
        </div>)}
      </details>
    </section>
    <section className="card"><h2><FileText size={21} />Interview Transcript</h2>
      <div className="report-transcript">
        {transcriptError ? <p role="alert">Could not load the transcript.</p> :
          !transcript ? <p role="status">Loading transcript…</p> :
          !transcript.length ? <p className="muted">No interview messages recorded.</p> :
          transcript.map(message => <article key={message.id}>
            <strong>{message.sender_role.replaceAll('_', ' ')}</strong>
            <time dateTime={message.created_at}>{new Date(message.created_at).toLocaleTimeString()}</time>
            <p>{message.message}</p>
          </article>)}
      </div>
    </section></div>
  </div>;
}
