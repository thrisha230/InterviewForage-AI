import {useEffect, useState} from 'react';
import {api, auth} from './api';

export function InterviewStatus({id, token}) {
  const [status, setStatus] = useState();
  const [localDeadline, setLocalDeadline] = useState();
  const [now, setNow] = useState(Date.now);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    let pending = false;
    async function refresh() {
      if (pending) return;
      pending = true;
      try {
        const {data} = await api.get(`/interviews/${id}/workspace`, {
          ...auth(token), signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        setStatus(data);
        setLocalDeadline(data.deadline
          ? Date.now() + Date.parse(data.deadline) - Date.parse(data.server_time)
          : undefined);
        setError('');
      } catch (error) {
        if (!controller.signal.aborted) setError(error.message);
      } finally {
        pending = false;
      }
    }
    void refresh();
    const poll = window.setInterval(refresh, 5000);
    const tick = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      controller.abort();
      window.clearInterval(poll);
      window.clearInterval(tick);
    };
  }, [id, token]);

  const seconds = localDeadline === undefined ? undefined : Math.max(0, Math.ceil((localDeadline - now) / 1000));
  return <section aria-label="Interview task">
    {seconds !== undefined && <p role="timer">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')} remaining</p>}
    {error && <p className="error" role="status">{error}</p>}
    {status && <>
      <h2>{status.changed_requirement ? 'Updated requirement' : 'Initial task'}</h2>
      <p>{status.changed_requirement ?? status.initial_task}</p>
    </>}
  </section>;
}
