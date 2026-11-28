import {useState} from 'react';
import {Link} from 'react-router-dom';
import {CalendarDays, Check, Clock3, Code2, Eye, Search, Users} from 'lucide-react';

const statuses = {created: 'Invited', active: 'In progress', completed: 'Completed'};

export function InterviewOverview({interviews, recent = false, candidateCount, demo = false}) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const [challenge, setChallenge] = useState('');
  const [date, setDate] = useState('');
  const challenges = [...new Set(interviews.map(row => row.challenge_title).filter(Boolean))].sort();
  const daysSince = row => (Date.now() - Date.parse(row.created_at)) / 86_400_000;
  const matched = interviews.filter(row => (!status || row.status === status) &&
    (!challenge || row.challenge_title === challenge) &&
    (!date || (daysSince(row) >= 0 && daysSince(row) < Number(date))) &&
    [row.candidate_name, row.candidate_email, row.challenge_title].some(value =>
      value?.toLowerCase().includes(query.trim().toLowerCase())));
  const pageSize = 5;
  const displayed = matched.slice(recent ? 0 : page * pageSize, recent ? pageSize : (page + 1) * pageSize);
  const counts = Object.keys(statuses).map(key => interviews.filter(row => row.status === key).length);
  const stats = [
    ['Total interviews', interviews.length, CalendarDays], ['Completed', counts[2], Check],
    [recent ? 'Invited' : 'In progress', recent ? counts[0] : counts[1], Clock3],
    [recent ? 'Total candidates' : 'Invited', recent ? candidateCount : counts[0], Users],
  ];
  const days = Array.from({length: 7}, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = date.toDateString();
    return {label: date.toLocaleDateString(undefined, {weekday: 'short'}),
      count: interviews.filter(row => row.started_at && new Date(row.started_at).toDateString() === key).length};
  });
  const max = Math.max(1, ...days.map(day => day.count));
  const total = counts.reduce((sum, count) => sum + count, 0);
  const invited = total ? counts[0] / total * 100 : 0;
  const active = total ? (counts[0] + counts[1]) / total * 100 : 0;
  return <>
    <div className="metric-grid">{stats.map(([label, value, Icon]) => <section className="card metric" key={label}>
      <span className="metric-icon"><Icon size={23} /></span><div><span>{label}</span><strong>{value}</strong></div>
    </section>)}</div>
    {recent && <div className="chart-grid">
      <section className="card"><h2>Interview activity</h2><p className="muted">Sessions started in the last 7 days</p>
        <div className="activity-chart">{days.map((day, index) => <div key={index}>
          <span>{day.count}</span><div className="activity-track"><i style={{height: `${day.count / max * 100}%`}} /></div><small>{day.label}</small>
        </div>)}</div>
      </section>
      <section className="card"><h2>Interview status</h2><p className="muted">Current status of your sessions</p>
        <div className="status-chart"><div className="score-ring" style={{background: total ? `conic-gradient(#a653fa ${invited}%, #57a2ff ${invited}% ${active}%, #35c88b ${active}% 100%)` : '#292844'}}><div><strong>{total}</strong><small>Interviews</small></div></div>
          <ul>{Object.values(statuses).map((label, index) => <li key={label}><i className={`legend-${index}`} />{label}<b>{counts[index]}</b></li>)}</ul>
        </div>
      </section>
    </div>}
    {!recent && <div className="card interview-filters">
      <label><Search size={18} /><input aria-label="Search interviews" placeholder="Search interviews or candidates…" value={query}
        onChange={event => {setQuery(event.target.value); setPage(0);}} /></label>
      <select aria-label="Filter by challenge" value={challenge} onChange={event => {setChallenge(event.target.value); setPage(0);}}>
        <option value="">All challenges</option>{challenges.map(title => <option key={title}>{title}</option>)}
      </select>
      <select aria-label="Filter by status" value={status} onChange={event => {setStatus(event.target.value); setPage(0);}}>
        <option value="">All statuses</option>{Object.entries(statuses).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
      </select>
      <select aria-label="Filter by creation date" value={date} onChange={event => {setDate(event.target.value); setPage(0);}}>
        <option value="">All dates</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option>
      </select>
    </div>}
    <section className="card interview-table-card">
      {recent && <div className="row table-heading"><h2>Recent interviews</h2>{!demo && <Link className="secondary" to="/interviews">View all interviews</Link>}</div>}
      <div className="table-scroll"><table className="interview-table">
        <thead><tr><th>Interview</th><th>Candidate</th><th>Created</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{displayed.map(row => <tr key={row.id}>
          <td><span className="table-icon"><Code2 size={16} /></span><strong>{row.challenge_title}</strong></td>
          <td><span className="candidate-initials" aria-hidden="true">{row.candidate_name?.trim().split(/\s+/).slice(0,2).map(word => word[0]).join('')}</span>{row.candidate_name}</td>
          <td>{row.created_at ? new Date(row.created_at).toLocaleString(undefined, {dateStyle:'medium', timeStyle:'short'}) : '—'}</td>
          <td><span className={`status ${row.status}`}>{statuses[row.status] ?? row.status}</span></td>
          <td><Link className="secondary" aria-label={`Review ${row.candidate_name}'s interview`} to={`/review/${row.id}`}><Eye size={17} /></Link></td>
        </tr>)}</tbody>
      </table></div>
      {!displayed.length && <p className="muted table-heading">{interviews.length ? 'No matching interviews.' : 'No interviews yet.'}</p>}
      {!recent && matched.length > 0 && <div className="row table-heading">
        <span>Showing {page * pageSize + 1}–{Math.min((page + 1) * pageSize, matched.length)} of {matched.length}</span>
        <div className="pagination"><button className="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
          <button className="secondary" disabled={(page + 1) * pageSize >= matched.length} onClick={() => setPage(page + 1)}>Next</button></div>
      </div>}
    </section>
  </>;
}
