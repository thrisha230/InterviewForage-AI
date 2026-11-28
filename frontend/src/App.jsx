import {Routes,Route,Link,Navigate,useLocation,useNavigate,useParams,useSearchParams} from 'react-router-dom';
import {useEffect,useState} from 'react';
import Editor from '@monaco-editor/react';
import {ComparisonChart} from './ComparisonChart';
import {api,auth} from './api';
import {ReviewerPages} from './ReviewerPages';
import {InterviewStatus} from './InterviewStatus';
import {CandidateSetup} from './CandidateSetup';
import {AssessmentView} from './AssessmentView';
import {invitationToken} from './invitation';
import {OnboardingSteps} from './OnboardingSteps';
import {BrainCircuit,Code2,Eye,EyeOff,LockKeyhole,Play,Save,ShieldCheck,TerminalSquare} from 'lucide-react';
const err=(e)=>e.message;
function Shell({children, candidate = false}) {
  return <><header>
    <Link to="/login" className="brand"><span><Code2 size={20}/></span>InterviewForge <b>AI</b></Link>
    <nav>{candidate ? <Link to="/help">Help</Link> : <><Link to="/dashboard">Dashboard</Link><Link to="/interviews">Interviews</Link><Link to="/candidates">Candidates</Link><Link to="/reports">Reports</Link></>}</nav>
  </header>{children}</>;
}

function LegacyInvitation() {
  const {inviteToken} = useParams();
  const {search} = useLocation();
  return <Navigate to="/login/candidate" replace state={{
    invitationInput: inviteToken ?? new URLSearchParams(search).get('token') ?? '',
  }} />;
}
function Home(){return <Shell><main className="hero"><div className="eyebrow">EVIDENCE-FIRST ENGINEERING INTERVIEWS</div><h1>See how candidates<br/><em>actually engineer.</em></h1><p>Live code, real tests, adaptive requirements, and distinct AI interview roles—all grounded in verifiable activity.</p><div className="actions"><Link className="primary" to="/dashboard">Open reviewer dashboard</Link><Link className="secondary" to="/join">Join an interview</Link></div><section className="features"><article><BrainCircuit/><h3>Purposeful AI roles</h3><p>A manager guides the flow while a technical lead evaluates evidence.</p></article><article><TerminalSquare/><h3>Real execution</h3><p>Candidate code runs only in disposable, restricted Docker containers.</p></article><article><ShieldCheck/><h3>Auditable evidence</h3><p>Every save, diff, test result, answer, and AI request stays attributable.</p></article></section></main></Shell>}
function Review({assessment = false}){const {id}=useParams();const token=sessionStorage.getItem('reviewer')??'';const [data,setData]=useState();const [events,setEvents]=useState([]);const [report,setReport]=useState();const [error,setError]=useState('');const [generating,setGenerating]=useState(false);useEffect(()=>{Promise.all([api.get(`/interviews/${id}`,auth(token)),api.get(`/interviews/${id}/events`,auth(token))]).then(([d,e])=>{setData(d.data);setEvents(e.data);if(d.data.status==='completed')api.get(`/interviews/${id}/report`,auth(token)).then(r=>setReport(r.data)).catch(()=>{})}).catch(e=>setError(err(e)))},[id,token]);const generate=async()=>{setGenerating(true);setError('');try{const method=report?'put':'post';setReport((await api[method](`/interviews/${id}/report`,{},auth(token))).data)}catch(e){setError(err(e))}finally{setGenerating(false)}};return <Shell><main className="page report-page">{error&&<p className="error">{error}</p>}{data&&<><div className="pageTitle row"><div><span>{data.status.toUpperCase()}</span><h1>{assessment ? 'Assessment report' : data.candidate.name}</h1><p>{assessment ? 'Detailed evaluation and feedback for the candidate' : data.challenge.title}</p></div>{assessment&&report&&<button className="secondary" onClick={()=>window.print()}>Print report</button>}{assessment&&data.status==='completed'&&<button className="primary" disabled={generating} onClick={generate}>{generating?'Reviewing submission…':report?'Regenerate assessment':'Generate assessment'}</button>}</div><nav className="actions review-tabs" aria-label="Session review"><Link className="secondary" to="/interviews">All interviews</Link><Link className="secondary" to={`/review/${id}`}>Evidence</Link><Link className="secondary" to={`/review/${id}/assessment`}>Assessment</Link>{data.status==='completed' && <Link className="secondary" to={`/review/${id}/submission`}>Submitted code</Link>}</nav>{assessment&&data.status!=='completed'&&<p className="muted">Assessment becomes available after the interview is completed.</p>}{assessment && <section className="card report-identity">
  <span className="workspace-avatar">{data.candidate.name.trim().split(/\s+/).slice(0,2).map(part=>part[0]).join('')}</span>
  <div><strong>{data.candidate.name}</strong><p>{data.candidate.email}</p></div>
  <div><small>Challenge</small><p>{data.challenge.title}</p></div>
  <div><small>Submitted</small><p>{data.completed_at ? new Date(data.completed_at).toLocaleString() : 'Pending'}</p></div>
</section>}
{assessment && data.status === 'completed' && <section className="card manual-assessment">
  <h2>Manual assessment</h2>
  {data.manual_review ? <>
    <p><strong>{data.manual_review.score}/100</strong> · Reviewer score</p>
    {data.manual_review.feedback && <p className="submitted-code">{data.manual_review.feedback}</p>}
  </> : <p>Review the submitted answer, then publish a score and feedback.</p>}
  <Link className="primary" to={`/review/${id}/submission`}>
    {data.manual_review ? 'Edit manual assessment' : 'Score submitted answer'}
  </Link>
</section>}
<div className="dashboardGrid">{!assessment&&<section className="card"><h2>Session</h2><p>{data.challenge.initial_task}</p><dl><dt>Phase</dt><dd>{data.current_phase}</dd><dt>Started</dt><dd>{data.started_at?new Date(data.started_at).toLocaleString():'Not started'}</dd></dl></section>}{!assessment&&<section className="card wide"><h2>Evidence timeline</h2>{events.map(e=><div className="event" key={e.id}><span>{new Date(e.created_at).toLocaleTimeString()}</span><b>{e.event_type.replaceAll('_',' ')}</b><small>{e.evidence_origin}</small></div>)}</section>}</div>{assessment&&report&&<AssessmentView report={report}/>}</>}</main></Shell>}
function Join() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const {state} = useLocation();
  const [input, setInput] = useState(params.get('token') ?? state?.invitationInput ?? '');
  const [invitation, setInvitation] = useState();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function join() {
    setError('');
    if (busy) return;
    const token = invitationToken(input);
    if (!token) {
      setError('Enter the full invitation link or token provided by your reviewer.');
      return;
    }
    setBusy(true);
    try {
      const {data} = await api.post('/interviews/join', {token});
      sessionStorage.setItem('candidate', token);
      sessionStorage.setItem('candidateInterview', data.id);
      setInvitation({token, preview: data});
      setInput('');
      navigate('/login/candidate', {replace: true});
    } catch (error) {
      setError(err(error));
    } finally {
      setBusy(false);
    }
  }

  async function start() {
    if (!invitation) return;
    const {token, preview} = invitation;
    setError('');
    setBusy(true);
    try {
      sessionStorage.setItem('candidate', token);
      sessionStorage.setItem('candidateInterview', preview.id);
      const next = {created: '/instructions', completed: '/completed'}[preview.status] ?? '';
      navigate(`/interview/${preview.id}${next}`, {replace: true});
    } catch (error) {
      setError(err(error));
    } finally {
      setBusy(false);
    }
  }

  const preview = invitation?.preview;
  return <Shell candidate><main className="page onboarding-page">
    <div className="review-heading"><h1>Candidate onboarding</h1><p>Get ready for your technical interview.</p></div>
    <div className="onboarding-frame"><OnboardingSteps step={0} />
    <div className="onboarding-grid"><div className="card login">
    <h2>Candidate Sign In</h2>
    {error && <p className="error" role="alert">{error}</p>}
    {!preview ? <form onSubmit={event => { event.preventDefault(); void join(); }}>
      <p>Your coding activity, test runs, messages, and AI use will be recorded.</p>
      <label>Invitation link or token
        <input value={input} onChange={event => { setInput(event.target.value); setError(''); }}
          autoComplete="off" autoCapitalize="none" spellCheck={false} required />
      </label>
      <button className="primary" disabled={busy}>{busy ? 'Checking invitation…' : 'Open invitation'}</button>
      <button className="secondary" type="button" onClick={() => navigate('/practice')}>
        Start practice interview
      </button>
      <p className="muted">Practice is open to everyone. An invitation is needed only for a private interview.</p>
      <Link to="/login/interviewer">Interviewer sign-in</Link>
    </form> : <>
      <h2>Welcome, {preview.candidate_name}</h2>
      <p><b>{preview.challenge.title}</b></p>
      <p>{preview.challenge.description}</p>
      <p className="muted">Python · {preview.challenge.difficulty} · {preview.duration_minutes} minutes</p>
      <p className="submitted-code">{preview.challenge.initial_task}</p>
      <button className="primary" onClick={start} disabled={busy}>
        {preview.status === 'completed' ? 'Review submitted code' :
          preview.status === 'created' ? 'Continue to instructions' : 'Resume interview'}
      </button>
      <button className="secondary" disabled={busy} onClick={() => { setInvitation(undefined); setInput(''); setError(''); navigate('/login/candidate', {replace: true}); }}>
        Use a different invitation
      </button>
    </>}
  </div><aside className="card onboarding-info">
    <h2>Interview instructions</h2>
    <p><BrainCircuit size={18}/> Get guidance from AI interviewers.</p>
    <p><Code2 size={18}/> Solve the assigned problem in the Python editor.</p>
    <p><ShieldCheck size={18}/> Submit your final code for review.</p>
  </aside></div></div></main></Shell>;
}

function PracticeInterview() {
  const [code, setCode] = useState('def is_even(number):\n    # Return True when number is even.\n    pass\n');
  const [submission, setSubmission] = useState(null);

  return <Shell candidate><main className="page">
    <div className="pageTitle">
      <span>Practice interview</span>
      <h1>Write an even-number check</h1>
    </div>
    <section className="card">
      <p>Implement <code>is_even(number)</code> so it returns <code>True</code> for even integers and <code>False</code> for odd integers.</p>
      {submission ? <>
        <h2>Practice submission</h2>
        <p role="status">Submitted at {submission.time.toLocaleTimeString()} in this browser.</p>
        <pre className="submitted-code"><code>{submission.code}</code></pre>
        <button type="button" className="primary" onClick={() => setSubmission(null)}>Edit and resubmit</button>
      </> : <>
        <Editor height="340px" theme="vs" language="python" value={code}
          onChange={value => setCode(value ?? '')} />
        <div className="actions review-tabs">
          <button type="button" className="primary" disabled={!code.trim()}
            onClick={() => setSubmission({code, time: new Date()})}>Submit code</button>
          <Link className="secondary" to="/join">Leave practice</Link>
        </div>
      </>}
      <p className="muted">Practice submissions stay on this page. Use a private interview invitation to share a submission with a reviewer.</p>
    </section>
  </main></Shell>;
}
function Interview(){const {id}=useParams();const token=sessionStorage.getItem('candidate')??'';const nav=useNavigate();const [files,setFiles]=useState([]);const [active,setActive]=useState();const [drafts,setDrafts]=useState({});const [busy,setBusy]=useState(false);const [output,setOutput]=useState('No execution yet.');const [messages,setMessages]=useState([]);const [prompt,setPrompt]=useState('');const [panel,setPanel]=useState('results');const [role,setRole]=useState('manager');useEffect(()=>{Promise.all([api.get(`/interviews/${id}/files`,auth(token)),api.get(`/interviews/${id}/messages`,auth(token))]).then(([f,m])=>{setFiles(f.data);setActive(f.data[0]);setMessages(m.data)}).catch(e=>setOutput(err(e)))},[id,token]);const save=async()=>{if(!active||busy)return;setBusy(true);try{const r=(await api.put(`/interviews/${id}/files/${active.id}`,{content:active.content,version:active.version},auth(token))).data;setActive(r);setDrafts(previous=>({...previous,[r.id]:undefined}));setFiles(v=>v.map(f=>f.id===r.id?r:f));setOutput(`Saved ${r.file_path} · version ${r.version}`)}catch(e){setOutput(err(e))}finally{setBusy(false)}};const execute=async(kind)=>{setPanel(kind==='test'?'results':'console');setOutput('Running in secure sandbox…');try{const r=(await api.post(`/interviews/${id}/${kind}`,{},auth(token))).data;setOutput([r.stdout,r.stderr,`Exit code: ${r.exit_code} · ${r.duration_ms}ms`].filter(Boolean).join('\n'))}catch(e){setOutput(err(e))}};const send=async()=>{if(!prompt.trim())return;try{const r=(await api.post(`/interviews/${id}/${role}/chat`,{message:prompt},auth(token))).data;setMessages(v=>[...v,{id:crypto.randomUUID(),sender_role:'candidate',message:prompt},r]);setPrompt('')}catch(e){setOutput(err(e))}};const finish=async()=>{
  if(busy||!confirm('Submit your code and finish this interview?'))return;
  setBusy(true);
  const changes=files.filter(file=>drafts[file.id]!==undefined && drafts[file.id]!==file.content)
    .map(file=>({id:file.id,version:file.version,content:drafts[file.id]}));
  try {
    await api.post(`/interviews/${id}/finish`,{files:changes},auth(token));
    nav(`/interview/${id}/completed`,{replace:true});
  } catch(error) {
    if (err(error) === 'Time has ended. Submit the last saved version.' &&
        confirm('Time has ended. Submit only the last saved versions? Unsaved changes will be left out.')) {
      try {
        await api.post(`/interviews/${id}/finish`, {}, auth(token));
        nav(`/interview/${id}/completed`, {replace:true});
      } catch (retryError) {
        setOutput(err(retryError));
      }
    } else {
      setOutput(err(error));
    }
  } finally {
    setBusy(false);
  }
};
const [capabilities, setCapabilities] = useState(null);
const [hintPending, setHintPending] = useState(false);
const [hintError, setHintError] = useState('');
async function requestHint() {
  if (hintPending) return;
  const message = 'Give me one conceptual hint for the current coding task.';
  setPanel('assistant');
  setHintPending(true);
  setHintError('');
  try {
    const {data} = await api.post(`/interviews/${id}/assistant/chat`, {message}, auth(token));
    setMessages(previous => [...previous, {id: crypto.randomUUID(), sender_role: 'candidate', message}, data]);
  } catch (error) {
    setHintError(err(error));
  } finally {
    setHintPending(false);
  }
}
useEffect(() => {
  const controller = new AbortController();
  api.get(`/interviews/${id}/system-check`, {...auth(token), signal: controller.signal})
    .then(({data}) => { if (!controller.signal.aborted) setCapabilities(data); })
    .catch(() => {});
  return () => controller.abort();
}, [id, token]);
const executeDrafts = async kind => {
  if (!capabilities?.sandbox_available) return;
  setBusy(true);
  setPanel(kind === 'test' ? 'results' : 'console');
  try {
    for (const file of files) {
      const content = drafts[file.id];
      if (content === undefined) continue;
      const {data: saved} = await api.put(`/interviews/${id}/files/${file.id}`,
        {content, version: file.version}, auth(token));
      setFiles(previous => previous.map(item => item.id === saved.id ? saved : item));
      if (active?.id === saved.id) setActive(saved);
      setDrafts(previous => ({...previous, [saved.id]: undefined}));
    }
    await execute(kind);
  } catch (error) {
    setOutput(err(error));
  } finally {
    setBusy(false);
  }
};
return <div className="ide reference-ide screenshot-ide">
  <div className="ideTop">
    <div className="brand"><span><Code2 size={19}/></span>InterviewForge <b>AI</b></div>
    <div>
      {capabilities?.ai_configured && <button className="secondary" type="button" onClick={requestHint}
        disabled={hintPending || busy}>{hintPending ? 'Requesting hint…' : 'Get Gemini hint'}</button>}
      <button className="finish" onClick={finish} disabled={busy}>End interview</button>
    </div>
  </div>
  <aside className="files">
    <span className="challenge-pill">Coding challenge</span>
    <InterviewStatus id={id ?? ''} token={token}/>
    <strong>WORKSPACE FILES</strong>
    {files.map(file => <button className={active?.id === file.id ? 'selected' : ''} disabled={busy}
      onClick={() => setActive({...file, content: drafts[file.id] ?? file.content})} key={file.id}>{file.file_path}</button>)}
  </aside>
  <div className="ide-stack">
    <section className="editor">
      <div className="tabs"><span className="editor-file"><Code2 size={16}/>{active?.file_path ?? 'Loading workspace'}</span><span>Python</span></div>
      <div className="editor-body">{active && <Editor theme="vs" language={active.language} value={active.content}
        options={{readOnly: busy, minimap: {enabled:false}, padding:{top:12}}}
        onChange={value => {
          setActive({...active, content:value ?? ''});
          setDrafts(previous => ({...previous, [active.id]:value ?? ''}));
        }} />}</div>
      <div className="ide-actions">
        <button className="secondary" onClick={save} disabled={busy || !active}><Save size={16}/>Save</button>
        {capabilities?.sandbox_available && <button className="secondary" onClick={() => executeDrafts('run')} disabled={busy || !active}><Play size={16}/>Run code</button>}
        <button className="primary" onClick={finish} disabled={busy || !active}>Submit solution</button>
      </div>
    </section>
    <section className="ide-results">
      <div className="result-tabs" aria-label="Workspace panels">
        {[[ 'results', capabilities?.sandbox_available ? 'Test results' : 'Submission status'],
          ...(capabilities?.sandbox_available ? [['console','Console']] : []),
          ...(capabilities?.ai_configured ? [['assistant','Interview team']] : []),
        ].map(([key,label]) =>
          <button key={key} aria-pressed={panel === key} onClick={() => setPanel(key)}>{label}</button>)}
      </div>
      {panel !== 'assistant' ? <div className="terminal">
        {!capabilities?.sandbox_available && <p>Write and submit your answer for manual review.</p>}
        {panel === 'results' && capabilities?.sandbox_available && <button className="secondary" onClick={() => executeDrafts('test')} disabled={busy || !active}><ShieldCheck size={16}/>Run tests</button>}
        {(capabilities?.sandbox_available || output !== 'No execution yet.') && <pre>{output}</pre>}
      </div> : <aside className="ai">
        {hintError && <p className="error" role="alert">{hintError}</p>}
        <div className="messages">{messages.length === 0 && <p className="muted">Ask for an explanation or a hint.</p>}
          {messages.map(message => <div className="message" key={message.id}><b>{message.sender_role}</b><p>{message.message}</p></div>)}
        </div>
        <label>Message recipient <select value={role} onChange={event => setRole(event.target.value)}>
          <option value="manager">Engineering Manager</option><option value="technical-lead">Technical Lead</option><option value="assistant">Coding Assistant</option>
        </select></label>
        <textarea value={prompt} onChange={event => setPrompt(event.target.value)} placeholder="Ask for a hint or explain your reasoning" />
        <button className="primary" onClick={send} disabled={!prompt.trim()}>Send response</button>
      </aside>}
    </section>
  </div>
</div>;
}
function ReviewerLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const [key, setKey] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const destination = location.state?.returnTo ?? '/dashboard';

  return <main className="reference-signin">
    <form className="card login reference-signin-card" onSubmit={async event => {
      event.preventDefault();
      setError('');
      if (!key.trim()) {
        setError('Enter a key to continue.');
        return;
      }
      setPending(true);
      try {
        const {data} = await api.post('/auth/login', {api_key: key.trim()});
        sessionStorage.setItem('reviewer', data.access_token);
        navigate(destination, {replace: true, state: location.state?.destinationState});
      } catch (error) {
        setError(err(error) === 'Invalid reviewer credentials'
          ? 'This key does not match the reviewer API key configured on the backend.'
          : err(error));
      } finally {
        setPending(false);
      }
    }}>
      <div className="signin-heading">
        <span className="signin-mark"><Code2 size={54} /></span>
        <h2>InterviewForge <b>AI</b></h2>
        <p>AI-Powered Technical Interview &amp; Assessment Platform</p>
        <h1>Interviewer Sign In</h1>
        <p>Welcome back! Please sign in to your reviewer workspace.</p>
      </div>
      <label>Reviewer API key
        <span className="signin-field">
          <LockKeyhole size={20} aria-hidden="true" />
          <input type={showKey ? 'text' : 'password'} required maxLength={500} value={key}
            autoComplete="current-password" onChange={event => setKey(event.target.value)} />
          <button type="button" aria-label={showKey ? 'Hide key' : 'Show key'} onClick={() => setShowKey(value => !value)}>
            {showKey ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </span>
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="primary" disabled={pending}>{pending ? 'Signing in…' : 'Sign In'}</button>
      <nav className="signin-links" aria-label="Other ways to continue">
        <Link to="/login/candidate">Candidate sign-in</Link><Link to="/help">Help</Link>
      </nav>
    </form>
  </main>;
}

function RoleLogin() {
  const location = useLocation();
  const navigate = useNavigate();
  const [invitationInput, setInvitationInput] = useState('');
  const candidateInterview = sessionStorage.getItem('candidateInterview');
  const candidateToken = sessionStorage.getItem('candidate');
  return <Shell candidate><main className="auth-screen">
    <section className="auth-brand">
      <h1>The future of technical interviews.</h1>
      <p>Run live Python interviews and review how candidates solve problems through code, tests, and recorded evidence.</p>
      <div className="auth-editor" aria-hidden="true">
        <span>main.py</span><pre><code>{'# Candidate workspace\n\ndef solve(problem):\n    # Write your solution\n    pass'}</code></pre>
      </div>
      <ul><li>AI interviewers</li><li>Real-world coding challenges</li><li>Secure execution</li><li>Evidence-based assessments</li></ul>
      <Link className="secondary" to="/help">Help and documentation</Link>
    </section>
    <section className="auth-options">
      <h2>Welcome back</h2>
      <section className="card">
        <ShieldCheck size={24} />
        <h2>Reviewer</h2>
        <p>Create invitations and review interview evidence and assessments.</p>
        <div className="actions review-tabs">
          <Link className="secondary" to="/login/interviewer" state={{...location.state, returnTo: location.state?.returnTo ?? '/dashboard'}}>Interviewer sign-in</Link>
        </div>
      </section>
      <section className="card">
        <Code2 size={24} />
        <h2>Candidate</h2>
        <p>Use your private invitation to open your coding interview.</p>
        <form className="form" onSubmit={event => {
          event.preventDefault();
          navigate('/login/candidate', {state: {invitationInput: invitationInput.trim()}});
        }}>
          <label>Invitation link or token<input value={invitationInput} onChange={event => setInvitationInput(event.target.value)} required /></label>
          <button className="primary" disabled={!invitationInput.trim()}>Join interview</button>
        </form>
        <div className="actions review-tabs">
          <Link className="primary" to="/practice">Start practice interview</Link>
          <Link className="secondary" to={candidateInterview && candidateToken
          ? `/interview/${candidateInterview}/instructions` : '/login/candidate'}>
            {candidateInterview && candidateToken ? 'Resume interview' : 'Use invitation'}
          </Link>
        </div>
      </section>
    </section>
  </main></Shell>;
}

function RequireCandidate({children}) {
  const {id} = useParams();
  const authorized = sessionStorage.getItem('candidate') &&
    sessionStorage.getItem('candidateInterview') === id;
  return authorized ? children : <Navigate to="/interview/unavailable" replace />;
}

function ExecutionCharts({executions = []}) {
  const runs = [...executions].reverse();
  const maxDuration = Math.max(1, ...runs.map(run => run.duration_ms));
  const points = runs.map((run, index) => ({
    x: runs.length === 1 ? 150 : 15 + index * 270 / (runs.length - 1),
    y: 88 - run.duration_ms * 70 / maxDuration,
  }));
  const outcomes = [
    {label: 'Exited with code 0', color: '#256b54', count: runs.filter(run => run.exit_code === 0).length},
    {label: 'Exited with nonzero code', color: '#a64435', count: runs.filter(run => run.exit_code != null && run.exit_code !== 0).length},
    {label: 'No exit code recorded', color: '#6452a4', count: runs.filter(run => run.exit_code == null).length},
  ];
  return <>
    <figure className="code-result-chart">
      <figcaption>Sandbox exit outcomes</figcaption>
      <div className="execution-outcomes" aria-hidden="true">
        {outcomes.map(outcome => <span key={outcome.label}
          style={{flexGrow: outcome.count, backgroundColor: outcome.color}} />)}
      </div>
      <ul className="execution-legend">{outcomes.map(outcome => <li key={outcome.label}>
        <span style={{backgroundColor: outcome.color}} aria-hidden="true" />
        {outcome.label} <strong>{outcome.count}</strong>
      </li>)}</ul>
    </figure>
    <figure className="code-result-chart">
      <figcaption>Sandbox duration over time</figcaption>
      {points.length ? <>
        <svg className="execution-trend" viewBox="0 0 300 100" role="img"
          aria-label={`Duration in milliseconds, oldest to newest: ${runs.map(run => run.duration_ms).join(', ')}`}>
          <path d="M 15 18 V 88 H 285" fill="none" stroke="#b9afd0" />
          <polyline points={points.map(point => `${point.x},${point.y}`).join(' ')}
            fill="none" stroke="#7041d5" strokeWidth="3" />
          {points.map((point, index) => <circle key={runs[index].id} cx={point.x} cy={point.y}
            r="4" fill="#7041d5"><title>{runs[index].duration_ms} ms</title></circle>)}
        </svg>
        <small>Oldest to newest · Scale 0–{maxDuration} ms</small>
      </> : <p className="muted">Run history will appear here when a sandbox execution is recorded.</p>}
    </figure>
  </>;
}

function SubmissionReview({reviewer = false}) {
  const {id} = useParams();
  const [submission, setSubmission] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    setError('');
    setSubmission(null);
    const token = sessionStorage.getItem(reviewer ? 'reviewer' : 'candidate') ?? '';
    api.get(`/interviews/${id}/${reviewer ? 'review-submission' : 'submission'}`, {
      ...auth(token), signal: controller.signal,
    }).then(({data}) => {
      if (!controller.signal.aborted) setSubmission(data);
    }).catch(error => {
      if (!controller.signal.aborted) setError(err(error));
    });
    return () => controller.abort();
  }, [id, reviewer]);

  async function saveReview(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    setSaved(false);
    setError('');
    try {
      const {data} = await api.put(`/interviews/${id}/review-submission`, {
        score: Number(form.get('score')), feedback: form.get('feedback'),
      }, auth(sessionStorage.getItem('reviewer') ?? ''));
      setSubmission(data);
      setSaved(true);
    } catch (error) {
      setError(err(error));
    } finally {
      setSaving(false);
    }
  }

  const automatedScore = submission?.automated_score;
  const displayedScore = submission?.review?.score ?? automatedScore?.score;
  const scoreLabel = submission?.review ? 'Published interviewer score' :
    automatedScore?.scope === 'overall' ? 'Automated overall score' :
      automatedScore ? 'Automated score for graded categories' : 'Code score';
  return <Shell candidate={!reviewer}><main className="page">
    <div className="review-heading">
      <h1>{reviewer ? 'Review submitted code' : 'Interview completed'}</h1>
      {!reviewer && submission && <p>Your code was submitted for review.</p>}
      {submission && <p>{submission.candidate_name} · {submission.challenge_title}</p>}
      {submission?.submitted_at && <p>Submitted {new Date(submission.submitted_at).toLocaleString()}</p>}
    </div>
    {error && <p role="alert" className="error">{error}</p>}
    {!submission && !error && <p role="status">Loading submission…</p>}
    {submission && <>
      <section className="card">
        <h2>Code results</h2>
        <div className="code-results-charts">
          <figure className="code-result-chart">
            <figcaption>{scoreLabel}</figcaption>
            <div className="code-score-chart" style={{'--score-fill': `${displayedScore ?? 0}%`}}>
              <span>{displayedScore != null ? `${displayedScore}/100` : 'Pending'}</span>
            </div>
            {automatedScore && <p>Automated assessment covered {automatedScore.coverage_percent}% of the rubric.</p>}
          </figure>
          <figure className="code-result-chart">
            <figcaption>Recent sandbox activity</figcaption>
            {['run', 'test'].map(kind => {
              const executions = submission.executions ?? [];
              const count = executions.filter(run => run.kind === kind).length;
              return <div key={kind}>
                <div className="row"><span>{kind === 'run' ? 'Code runs' : 'Test runs'}</span><strong>{count}</strong></div>
                <div className="code-result-track" aria-hidden="true">
                  <span style={{width: `${executions.length ? count / executions.length * 100 : 0}%`}} />
                </div>
              </div>;
            })}
          </figure>
          <ExecutionCharts executions={submission.executions} />
        </div>
        <section className="code-result-chart">
          <h3>All rubric scores</h3>
          {!submission.rubric_scores?.length ? <p>No automated assessment has been saved for this submission.</p> :
            <ul className="run-chart">{submission.rubric_scores.map(entry => <li key={entry.skill}>
              <div className="row">
                <span>{entry.skill} · {entry.weight}% of the rubric</span>
                <strong>{entry.score == null ? 'Not scored' : `${entry.score}/100`}</strong>
              </div>
              {entry.score != null && <meter className="results-meter" min="0" max="100"
                value={entry.score} aria-label={`${entry.skill} score out of 100`} />}
              {entry.score == null && <p className="muted">The assessment did not have enough evidence to grade this category.</p>}
            </li>)}</ul>}
        </section>
        {submission.review ? <>
          <p><strong>{submission.review.score}/100</strong> · Published interviewer score</p>
          {submission.review.feedback && <p className="submitted-code">{submission.review.feedback}</p>}
        </> : <p>{automatedScore ? 'Awaiting the interviewer’s published review.' :
          'No score is available yet. The assessment needs graded evidence or a published interviewer review.'}</p>}
        {reviewer && <Link className="secondary" to={`/review/${id}/assessment`}>Open assessment report</Link>}
        <h3>Recent sandbox runs</h3>
        <p className="muted">Runs reflect the code at the time of execution.</p>
        {!submission.executions?.length ? <p>No sandbox runs recorded.</p> :
          <ul className="run-chart">{submission.executions.map(run => <li key={run.id}>
            {run.kind === 'test' ? 'Test run' : 'Code run'} · {run.status.replaceAll('_', ' ')}
            {run.exit_code != null && ` · Exit code ${run.exit_code}`}
            { ` · ${run.duration_ms} ms · ${new Date(run.created_at).toLocaleString()}`}
            <meter className="results-meter" min="0"
              max={Math.max(1, ...submission.executions.map(item => item.duration_ms))}
              value={run.duration_ms} aria-label={`Run duration ${run.duration_ms} milliseconds`} />
          </li>)}</ul>}
      </section>
      <section className="card"><h2>Assigned question</h2><p className="submitted-code">{submission.question}</p></section>
      <section className="card">
        <h2>Code comparison</h2>
        {!submission.code_comparison && submission.comparison_preview &&
          <ComparisonChart comparison={submission.comparison_preview} preview />}
        {submission.code_comparison ? <>
          <p><strong>Gemini hint</strong> {submission.code_comparison.hint}</p>
          <ComparisonChart comparison={submission.code_comparison} />
        </> : <p>{reviewer ? 'Generate or regenerate the assessment to request a Gemini comparison.' :
          'The reference solution and hint appear here once your interviewer generates the comparison.'}</p>}
        <div className="code-comparison">
          <div><h3>Submitted code</h3>{submission.files.map(file => <div key={file.id}>
            <h4>{file.file_path}</h4><pre className="submitted-code"><code>{file.content}</code></pre>
          </div>)}</div>
          {submission.code_comparison && <div>
            <h3>Expected solution from Gemini</h3>
            <pre className="submitted-code"><code>{submission.code_comparison.expected_solution}</code></pre>
          </div>}
        </div>
      </section>
      {reviewer ? <form className="card form review-form" onSubmit={saveReview}
        key={submission.review?.reviewed_at ?? 'new-review'}>
        <h2>Score the submission</h2>
        <label>Code score out of 100
          <input name="score" type="number" min="0" max="100" step="1" required
            defaultValue={submission.review?.score ?? ''} disabled={saving} />
        </label>
        <label>Feedback for the candidate
          <textarea name="feedback" rows={5} maxLength={4000}
            defaultValue={submission.review?.feedback ?? ''} disabled={saving} />
        </label>
        <button className="primary" disabled={saving}>{saving ? 'Saving…' : 'Publish score'}</button>
        {saved && <p role="status">Score published to the candidate’s submission page.</p>}
      </form> : null}
    </>}
    <Link className="secondary" to={reviewer ? `/review/${id}` : '/login'}>
      {reviewer ? 'Back to interview evidence' : 'Back to role selection'}
    </Link>
  </main></Shell>;
}

function RequireReviewer({children}) {
  const location = useLocation();
  if (!sessionStorage.getItem('reviewer')) {
    return <Navigate to="/login/interviewer" replace state={{returnTo: location.pathname + location.search, destinationState: location.state}} />;
  }
  return <>{children}</>;
}

function PublicInfo({page}) {
  const navigate = useNavigate();
  const content = {
    unavailable: ['Interview unavailable', 'Open your original invitation again. If the link has expired or the interview was cancelled, contact your interviewer.'],
    unauthorized: ['403 · Access denied', 'Sign in with the role authorized to open this page.'],
    missing: ['404 · Page not found', 'Check the address or return to sign-in.'],
    help: ['InterviewForge help', 'Choose the workflow you need below.'],
  };
  return <Shell candidate><main className="page">
    <div className="review-heading"><h1>{content[page][0]}</h1><p>{content[page][1]}</p></div>
    {page === 'help' && <div className="review-grid">
      <section className="card"><h2>For interviewers</h2><p>Open Invitations, choose a library challenge or write a question, then share the generated link. After submission, open the interview to review code and publish feedback.</p><Link className="secondary" to="/invitations">Create invitation</Link></section>
      <section className="card"><h2>For candidates</h2><p>Open your invitation, review the instructions, and complete the system check. Use Run and Test to execute saved files in the Python sandbox. You can ask the Coding Assistant for a conceptual hint before submitting.</p><Link className="secondary" to="/login/candidate">Use invitation</Link></section>
    </div>}
    <div className="actions review-tabs"><Link className="primary" to="/login">Return to sign-in</Link><button className="secondary" onClick={() => navigate(-1)}>Back</button></div>
  </main></Shell>;
}

export default function App() {
  return <Routes>
    <Route path="/" element={<Navigate to="/login" replace />} />
    <Route path="/login" element={<RoleLogin />} />
    <Route path="/login/reviewer" element={<ReviewerLogin />} />
    <Route path="/login/interviewer" element={<ReviewerLogin />} />
    <Route path="/login/candidate" element={<Join />} />
    <Route path="/about" element={<Home />} />
    <Route path="/dashboard" element={<RequireReviewer><ReviewerPages page="overview" /></RequireReviewer>} />
    <Route path="/interviews" element={<RequireReviewer><ReviewerPages page="interviews" /></RequireReviewer>} />
    <Route path="/invitations" element={<RequireReviewer><ReviewerPages page="invitations" /></RequireReviewer>} />
    <Route path="/challenges" element={<RequireReviewer><ReviewerPages page="challenges" /></RequireReviewer>} />
    <Route path="/candidates/:candidateSessionId?" element={<RequireReviewer><ReviewerPages page="candidates" /></RequireReviewer>} />
    <Route path="/reports" element={<RequireReviewer><ReviewerPages page="reports" /></RequireReviewer>} />
    <Route path="/review/:id" element={<RequireReviewer><Review /></RequireReviewer>} />
    <Route path="/review/:id/assessment" element={<RequireReviewer><Review assessment /></RequireReviewer>} />
    <Route path="/review/:id/submission" element={<RequireReviewer><SubmissionReview reviewer /></RequireReviewer>} />
    <Route path="/join" element={<LegacyInvitation />} />
    <Route path="/join/:inviteToken" element={<LegacyInvitation />} />
    <Route path="/practice" element={<PracticeInterview />} />
    <Route path="/interview/unavailable" element={<PublicInfo page="unavailable" />} />
    <Route path="/interview/:id/instructions" element={<RequireCandidate><Shell candidate><CandidateSetup /></Shell></RequireCandidate>} />
    <Route path="/interview/:id/check" element={<RequireCandidate><Shell candidate><CandidateSetup readiness /></Shell></RequireCandidate>} />
    <Route path="/interview/:id/completed" element={<RequireCandidate><SubmissionReview /></RequireCandidate>} />
    <Route path="/interview/:id" element={<RequireCandidate><Interview /></RequireCandidate>} />
    <Route path="/interview/:id/submission" element={<RequireCandidate><SubmissionReview /></RequireCandidate>} />
    <Route path="/help" element={<PublicInfo page="help" />} />
    <Route path="/unauthorized" element={<PublicInfo page="unauthorized" />} />
    <Route path="*" element={<PublicInfo page="missing" />} />
  </Routes>;
}
