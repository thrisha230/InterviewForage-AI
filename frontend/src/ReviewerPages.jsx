import {useEffect, useState} from 'react';
import {Link, NavLink, useLocation, useNavigate, useParams} from 'react-router-dom';
import {ClipboardList, Code2, FileBarChart, LayoutDashboard, MailPlus, Plus, Puzzle, Users} from 'lucide-react';
import {InterviewOverview} from './InterviewOverview';
import {QuestionBank, questions, languages} from './QuestionBank';
import {api, auth} from './api';
import './reviewer.css';

const sections = {
  overview: {title: 'Reviewer overview', path: '/dashboard', icon: LayoutDashboard},
  interviews: {title: 'Interviews', path: '/interviews', icon: ClipboardList},
  invitations: {title: 'Create invitation', path: '/invitations', icon: MailPlus},
  challenges: {title: 'Question Bank', path: '/challenges', icon: Puzzle},
  candidates: {title: 'Candidates', path: '/candidates', icon: Users},
  reports: {title: 'Reports', path: '/reports', icon: FileBarChart},
};

export function ReviewerPages({page}) {
  const navigate = useNavigate();
  const {state} = useLocation();
  const suggestedQuestion = state?.question ?? '';
  const {candidateSessionId} = useParams();
  const token = sessionStorage.getItem('reviewer') ?? '';
  const [interviews, setInterviews] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [invitation, setInvitation] = useState('');
  const [copiedInvitation, setCopiedInvitation] = useState('');
  const [source, setSource] = useState(suggestedQuestion ? 'custom' : 'bank');
  const [language, setLanguage] = useState(() => localStorage.getItem('questionBankLanguage') || 'Python');
  const [questionId, setQuestionId] = useState('');
  const [libraryError, setLibraryError] = useState('');
  const bankQuestion = questions.find(question => question.id === questionId && question.language === language);
  useEffect(() => { if (suggestedQuestion) setSource('custom'); }, [suggestedQuestion]);

  useEffect(() => {
    const controller = new AbortController();
    const config = {...auth(token), signal: controller.signal};
    setLoading(true);
    setError('');
    setLibraryError('');
    setInvitation('');
    const request = ['overview', 'interviews', 'candidates', 'reports'].includes(page)
      ? api.get('/interviews', config).then(result => setInterviews(result.data))
      : api.get('/challenges', config).then(result => setChallenges(result.data));
    request.catch(error => {
      if (!controller.signal.aborted) {
        if (page === 'invitations' || page === 'challenges') setLibraryError(error.message);
        else setError(error.message);
      }
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [page, token]);

  const candidateGroups = new Map();
  for (const interview of interviews) {
    const identity = interview.candidate_email.toLowerCase();
    if (!candidateGroups.has(identity)) candidateGroups.set(identity, []);
    candidateGroups.get(identity).push(interview);
  }
  const candidate = interviews.find(interview => interview.id === candidateSessionId);
  const completedReports = interviews.filter(interview => interview.status === 'completed');

  async function createInvitation(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError('');
    setInvitation('');
    setSubmitting(true);
    try {
      const {data} = await api.post('/interviews', {
        candidate: {name: form.get('name'), email: form.get('email')},
        ...(source === 'library' ? {challenge_id: form.get('challenge')} :
          {question: source === 'bank' ? bankQuestion?.prompt : form.get('question')}),
      }, auth(token));
      setInvitation(data.join_url);
    } catch (error) {
      setError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return <main className="review-workspace">
    <aside className="review-sidebar">
      <Link className="brand workspace-brand" to="/dashboard"><span><Code2 size={20}/></span>InterviewForge <b>AI</b></Link>
      <nav aria-label="Reviewer workspace">
        {Object.values(sections).map(({title, path, icon: Icon}) =>
          <NavLink key={path} to={path}><Icon size={18} />{title}</NavLink>
        )}
      </nav>
      <button className="secondary" onClick={() => {
        sessionStorage.removeItem('reviewer');
        navigate('/login', {replace: true});
      }}>Sign out</button>
    </aside>
    <section className="review-content">
      <div className="workspace-topbar"><Link to="/help">Help</Link><span className="workspace-avatar">R</span><strong>Reviewer</strong></div>
      <div className="review-heading workspace-heading">
        <div><h1>{page === 'overview' ? 'Welcome back, Reviewer' : sections[page].title}</h1>
        <p>{{
          overview: 'Track your coding interviews and pick up where you left off.',
          interviews: 'Open a session to review its evidence and assessment.',
          invitations: 'Choose a challenge and create a private candidate link.',
          challenges: 'Explore the coding exercises available for interviews.',
          candidates: 'Open a candidate’s recorded interview history.',
          reports: 'Open generated assessments for human review.',
        }[page]}</p></div>
        {['overview', 'interviews'].includes(page) && <Link className="primary" to="/invitations"><Plus size={18} />Create interview</Link>}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {loading && <p role="status">Loading…</p>}
      {!loading && !error && page === 'candidates' && <section className="card">
        {candidateSessionId ? <>
          <Link className="secondary" to="/candidates">All candidates</Link>
          {candidate ? <>
            <h2>{candidate.candidate_name}</h2><p>{candidate.candidate_email}</p>
            {candidateGroups.get(candidate.candidate_email.toLowerCase()).map(interview => <div className="tableRow" key={interview.id}>
              <b>{interview.challenge_title}</b><span>{interview.status}</span>
              <Link className="secondary" to={`/review/${interview.id}`}>Review interview</Link>
            </div>)}
          </> : <p>Candidate history unavailable.</p>}
        </> : <>
          {!candidateGroups.size && <p>No candidates yet.</p>}
          {[...candidateGroups.values()].map(group => <div className="tableRow" key={group[0].id}>
            <b>{group[0].candidate_name}</b><span>{group[0].candidate_email}</span><span>{group.length} interview{group.length === 1 ? '' : 's'}</span>
            <Link className="secondary" to={`/candidates/${group[0].id}`}>Open profile</Link>
          </div>)}
        </>}
      </section>}
      {!loading && !error && page === 'reports' && <section className="card">
        {!completedReports.length && <p>No completed interviews yet.</p>}
        {completedReports.map(interview => <div className="tableRow" key={interview.id}>
          <b>{interview.candidate_name}</b><span>{interview.challenge_title}</span>
          <Link className="secondary" to={`/review/${interview.id}/submission`}>Code results</Link>
        </div>)}
      </section>}
      {!loading && !error && ['overview', 'interviews'].includes(page) &&
        <InterviewOverview key={page} interviews={interviews} recent={page === 'overview'} candidateCount={candidateGroups.size} />}
      {page === 'challenges' && <QuestionBank challenges={libraryError ? [] : challenges} />}
      {page === 'invitations' && <form onSubmit={createInvitation} className="card form review-form">
        <label>Candidate name<input name="name" required minLength={2} maxLength={120} /></label>
        <label>Candidate email<input name="email" type="email" required maxLength={320} /></label>
        <label>Question source<select value={source} onChange={event => {
          setSource(event.target.value);
          setInvitation('');
          setError('');
        }}>
          <option value="bank">Question Bank</option>
          <option value="library">Challenge library</option>
          <option value="custom">Write my own question</option>
        </select></label>
        {source === 'bank' && <>
          <label>Preferred language<select value={language} onChange={event => {
            setLanguage(event.target.value);
            localStorage.setItem('questionBankLanguage', event.target.value);
            setQuestionId('');
            setInvitation('');
          }}>
            <option value="">Select a language</option>
            {languages.map(option => <option key={option}>{option}</option>)}
          </select></label>
          {language && <label>Interview question<select value={questionId} required onChange={event => {
            setQuestionId(event.target.value);
            setInvitation('');
          }}>
            <option value="">Select a question</option>
            {questions.filter(question => question.language === language).map(question =>
              <option key={question.id} value={question.id}>{question.title} · {question.library}</option>)}
          </select></label>}
          {bankQuestion && <p>{bankQuestion.prompt}</p>}
          {((bankQuestion && !bankQuestion.assignable) || (language && language !== 'Python')) &&
            <p className="muted">Discussion prompts are for reviewer reference. The coding workspace supports Python standard-library exercises.</p>}
        </>}
        {source === 'custom' && <label>Python interview question<textarea key={suggestedQuestion} name="question" defaultValue={suggestedQuestion} rows={7} maxLength={8000} required /></label>}
        {source === 'library' && <label>Challenge<select name="challenge" required>
          <option value="">Select a challenge</option>
          {challenges.map(challenge => <option key={challenge.id} value={challenge.id}>{challenge.title}</option>)}
        </select></label>}
        {libraryError && <p className="muted" role="status">{libraryError}</p>}
        {source === 'library' && !loading && !challenges.length && !libraryError && <p>No challenges available.</p>}
        <button className="primary" disabled={submitting || (source === 'library' && (loading || !challenges.length || Boolean(libraryError))) ||
          (source === 'bank' && !bankQuestion?.assignable)}>{submitting ? 'Creating…' : 'Create invitation'}</button>
        {invitation && <>
          <label>Private invitation link<input readOnly value={invitation} onFocus={event => event.target.select()} /></label>
          <button className="secondary" type="button" onClick={async () => {
            try {
              await navigator.clipboard.writeText(invitation);
              setCopiedInvitation(invitation);
            } catch {
              setError('Could not copy the invitation. Select and copy the full link from the field above.');
            }
          }}>Copy invitation link</button>
          {copiedInvitation === invitation && <p role="status">Invitation link copied.</p>}
        </>}
      </form>}
    </section>
  </main>;
}
