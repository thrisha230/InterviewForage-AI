import {useState} from 'react';
import {Link} from 'react-router-dom';

export const questions = [
  {id: 'word-frequency', language: 'Python', library: 'collections', level: 'Easy', title: 'Most frequent words', prompt: 'Write a function that returns the three most frequent words in a list. Break ties alphabetically and return fewer than three words if necessary.', assignable: true},
  {id: 'meeting-overlap', language: 'Python', library: 'datetime', level: 'Medium', title: 'Overlapping meetings', prompt: 'Given a list of meeting start and end times, determine whether any meetings overlap. A meeting that starts exactly when another ends does not overlap.', assignable: true},
  {id: 'consecutive-groups', language: 'Python', library: 'itertools', level: 'Easy', title: 'Group consecutive duplicates', prompt: 'Group consecutive duplicate values and return each value with its count. For example, [1, 1, 2, 1] should return [(1, 2), (2, 1), (1, 1)].', assignable: true},
  {id: 'task-api', language: 'Python', library: 'FastAPI + Pydantic', level: 'Medium', title: 'Validate a task endpoint', prompt: 'Sketch a POST /tasks endpoint that validates a title and an optional due date. Explain how it handles invalid inputs.'},
  {id: 'candidate-search', language: 'JavaScript', library: 'React', level: 'Medium', title: 'Searchable candidate list', prompt: 'Describe how you would build a searchable candidate list with a status filter and an empty state in React.'},
  {id: 'invitation-schema', language: 'TypeScript', library: 'Zod', level: 'Medium', title: 'Validate an invitation', prompt: 'Design a schema to validate an interview invitation with an email, date, and duration. Show how you would return field-level errors.'},
  {id: 'first-unique', language: 'Java', library: 'java.util', level: 'Easy', title: 'First non-repeating character', prompt: 'Find the first non-repeating character in a string using java.util collections. Explain the time and space complexity.'},
  {id: 'merge-intervals', language: 'C++', library: 'STL', level: 'Medium', title: 'Merge overlapping intervals', prompt: 'Explain how to merge overlapping intervals using std::vector and std::sort. Include the time complexity.'},
];

export const languages = [...new Set(questions.map(question => question.language))];

export function QuestionBank({challenges = [], demo = false}) {
  const [language, setLanguage] = useState(() => localStorage.getItem('questionBankLanguage') ?? '');
  const matching = questions.filter(question => !language || question.language === language);

  return <>
    <div className="card interview-filters">
      <label>Preferred language
        <select value={language} onChange={event => {
          setLanguage(event.target.value);
          localStorage.setItem('questionBankLanguage', event.target.value);
        }}>
          <option value="">All languages</option>
          {languages.map(option => <option key={option}>{option}</option>)}
        </select>
      </label>
    </div>
    <div className="review-grid">
      {matching.map(question => <article className="card" key={question.id}>
        <span className="status">{question.language} · {question.level}</span>
        <h2>{question.title}</h2>
        <p className="muted">{question.library}</p>
        <p>{question.prompt}</p>
        {question.assignable
          ? <Link className="secondary" to="/invitations" state={{question: question.prompt}}>Use in interview</Link>
          : <span className="muted">Discussion prompt</span>}
      </article>)}
      {!demo && (!language || language === 'Python') && challenges.map(challenge =>
        <article className="card" key={challenge.id}>
          <span className="status">Python · {challenge.difficulty}</span>
          <h2>{challenge.title}</h2><p>{challenge.description}</p>
          <p className="muted">{challenge.initial_task}</p>
        </article>)}
    </div>
  </>;
}
