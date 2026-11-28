import {useEffect, useState} from 'react';
import {Link, useNavigate, useParams} from 'react-router-dom';
import {loader} from '@monaco-editor/react';
import {api, auth} from './api';
import {OnboardingSteps} from './OnboardingSteps';

export function CandidateSetup({readiness = false}) {
  const {id} = useParams();
  const navigate = useNavigate();
  const token = sessionStorage.getItem('candidate') ?? '';
  const [acknowledged, setAcknowledged] = useState(false);
  const [checks, setChecks] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!readiness) return;
    const controller = new AbortController();
    setChecks(null);
    setError('');
    const editor = loader.init();
    Promise.allSettled([
      api.get(`/interviews/${id}/system-check`, {...auth(token), signal: controller.signal, timeout: 12000}),
      editor,
    ]).then(([server, monaco]) => {
      if (controller.signal.aborted) return;
      const data = server.status === 'fulfilled' ? server.value.data : null;
      setChecks({data, editor: monaco.status === 'fulfilled'});
      if (!data) setError(server.reason.message);
    });
    return () => {
      controller.abort();
      editor.cancel();
    };
  }, [id, token, readiness, attempt]);

  async function start() {
    setBusy(true);
    setError('');
    try {
      if (checks.data.status === 'created') {
        await api.post(`/interviews/${id}/start`, {}, auth(token));
      }
      const destination = checks.data.status === 'completed' ? '/completed' : '';
      navigate(`/interview/${id}${destination}`, {replace: true});
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  const ready = checks?.data?.workspace_ready && checks?.editor;
  return <main className="page onboarding-page">
    <div className="review-heading">
      <h1>{readiness ? 'System readiness check' : 'Interview instructions'}</h1>
      <p>{readiness ? 'Check the services needed before the interview timer begins.' : 'Read the rules and recording notice before starting.'}</p>
    </div>
    <OnboardingSteps step={readiness ? 2 : 1} />
    {error && <p className="error" role="alert">{error}</p>}
    {readiness ? <section className="card">
      {!checks ? <p role="status">Checking interview services…</p> : <dl className="setup-checks">
        <dt>Backend and invitation</dt><dd>{checks.data ? 'Ready' : 'Failed'}</dd>
        <dt>Candidate workspace</dt><dd>{checks.data?.workspace_ready ? 'Ready' : 'Unavailable'}</dd>
        <dt>Monaco code editor</dt><dd>{checks.editor ? 'Ready' : 'Failed'}</dd>
        <dt>Python execution (optional)</dt><dd>{checks.data?.sandbox_available ? 'Available' : 'Manual review only'}</dd>
        <dt>AI guidance (optional)</dt><dd>{checks.data?.ai_configured ? 'Configured · live response unverified' : 'Unavailable'}</dd>
      </dl>}
      {ready && !checks.data.sandbox_available && <p>You can edit, save, and submit your answer for reviewer feedback. Running code and tests requires the Python sandbox.</p>}
      <div className="actions review-tabs">
        <Link className="secondary" to={`/interview/${id}/instructions`}>Back</Link>
        <button className="secondary" disabled={!checks || busy} onClick={() => setAttempt(value => value + 1)}>Retry checks</button>
        <button className="primary" disabled={!ready || busy} onClick={start}>{busy ? 'Opening…' : 'Start interview'}</button>
      </div>
    </section> : <section className="card form">
      <h2>What you’ll do</h2>
      <p>Open the question, write your answer in the editor, and submit it for review. If a requirement changes, it will appear in the workspace.</p>
      <h2>How your work is reviewed</h2>
      <p>Your interviewer can review your code quality, debugging approach, technical decisions, and use of AI guidance.</p>
      <h2>AI and activity recording</h2>
      <p>You can ask for conceptual explanations and debugging hints. Saved code changes, execution results, and AI conversations are recorded for review.</p>
      <label className="setup-ack"><input type="checkbox" checked={acknowledged} onChange={event => setAcknowledged(event.target.checked)} /> I understand the rules and activity recording notice.</label>
      <div className="actions review-tabs">
        <Link className="secondary" to="/login/candidate">Back</Link>
        <button className="primary" disabled={!acknowledged} onClick={() => navigate(`/interview/${id}/check`)}>Continue to system check</button>
      </div>
    </section>}
  </main>;
}
