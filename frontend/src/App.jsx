import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Circle, ClipboardList, LogOut, Plus, Search, Trash2, Pencil, X, ListTodo } from 'lucide-react';
import { api } from './api';

const STATUSES = ['Pending', 'In Progress', 'Completed'];
const emptyForm = { title: '', description: '', dueDate: '' };

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('task_token') || '');
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('task_user') || 'null'); } catch { return null; }
  });
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function loadTasks(currentToken = token) {
    const data = await api('/tasks', { token: currentToken });
    setTasks(data.tasks);
  }

  useEffect(() => {
    if (!token) return;
    loadTasks().catch(() => logout());
  }, [token]);

  function saveSession(data) {
    localStorage.setItem('task_token', data.token);
    localStorage.setItem('task_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    setError('');
  }

  function logout() {
    localStorage.removeItem('task_token');
    localStorage.removeItem('task_user');
    setToken('');
    setUser(null);
    setTasks([]);
  }

  async function submitAuth(event) {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      const endpoint = authMode === 'login' ? '/auth/login' : '/auth/register';
      const data = await api(endpoint, { method: 'POST', body: JSON.stringify(authForm) });
      saveSession(data);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  function openCreate() {
    setEditingId(null); setForm(emptyForm); setShowForm(true); setError('');
  }

  function openEdit(task) {
    setEditingId(task._id);
    setForm({
      title: task.title,
      description: task.description || '',
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : ''
    });
    setShowForm(true); setError('');
  }

  async function submitTask(event) {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      const body = { ...form, dueDate: form.dueDate || null };
      if (editingId) {
        await api(`/tasks/${editingId}`, { token, method: 'PATCH', body: JSON.stringify(body) });
      } else {
        await api('/tasks', { token, method: 'POST', body: JSON.stringify(body) });
      }
      await loadTasks();
      setShowForm(false); setForm(emptyForm); setEditingId(null);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  async function updateStatus(task, status) {
    try {
      const data = await api(`/tasks/${task._id}`, { token, method: 'PATCH', body: JSON.stringify({ status }) });
      setTasks(old => old.map(item => item._id === task._id ? data.task : item));
    } catch (err) { setError(err.message); }
  }

  async function deleteTask(id) {
    if (!window.confirm('Delete this task? This cannot be undone.')) return;
    try {
      await api(`/tasks/${id}`, { token, method: 'DELETE' });
      setTasks(old => old.filter(task => task._id !== id));
    } catch (err) { setError(err.message); }
  }

  const visibleTasks = useMemo(() => tasks.filter(task => {
    const matchesFilter = filter === 'All' || task.status === filter;
    const q = search.toLowerCase();
    return matchesFilter && `${task.title} ${task.description}`.toLowerCase().includes(q);
  }), [tasks, filter, search]);

  const counts = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'Pending').length,
    progress: tasks.filter(t => t.status === 'In Progress').length,
    completed: tasks.filter(t => t.status === 'Completed').length
  };

  if (!token) return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="brand-mark"><ListTodo size={25} /></div>
        <p className="eyebrow">YOUR PERSONAL WORKSPACE</p>
        <h1>{authMode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <p className="muted">{authMode === 'login' ? 'Sign in to organise your day.' : 'Get started with a clearer to-do list.'}</p>
        <form onSubmit={submitAuth} className="stack-form">
          {authMode === 'register' && <label>Full name<input required value={authForm.name} onChange={e => setAuthForm({ ...authForm, name: e.target.value })} placeholder="Your name" /></label>}
          <label>Email address<input required type="email" value={authForm.email} onChange={e => setAuthForm({ ...authForm, email: e.target.value })} placeholder="you@example.com" /></label>
          <label>Password<input required minLength="8" type="password" value={authForm.password} onChange={e => setAuthForm({ ...authForm, password: e.target.value })} placeholder="At least 8 characters" /></label>
          {error && <p className="error">{error}</p>}
          <button className="primary full" disabled={busy}>{busy ? 'Please wait…' : authMode === 'login' ? 'Sign in' : 'Create account'}</button>
        </form>
        <p className="switch-auth">{authMode === 'login' ? "Don't have an account?" : 'Already registered?'} <button onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setError(''); }}> {authMode === 'login' ? 'Sign up' : 'Sign in'}</button></p>
      </section>
    </main>
  );

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark small"><ListTodo size={20} /></span> TaskFlow</a>
        <div className="user-area"><span className="avatar">{(user?.name || 'U').slice(0, 1).toUpperCase()}</span><span className="user-name">{user?.name}</span><button className="icon-button" title="Sign out" onClick={logout}><LogOut size={18} /></button></div>
      </header>

      <section className="welcome">
        <div><p className="eyebrow">WORKSPACE / OVERVIEW</p><h1>Good to see you, {user?.name?.split(' ')[0]}.</h1><p className="muted">A little progress each day adds up to big results.</p></div>
        <button className="primary" onClick={openCreate}><Plus size={18} /> Add new task</button>
      </section>

      <section className="stats-grid">
        <Stat label="Total tasks" value={counts.total} icon={<ClipboardList />} />
        <Stat label="Pending" value={counts.pending} icon={<Circle />} />
        <Stat label="In progress" value={counts.progress} icon={<Pencil />} />
        <Stat label="Completed" value={counts.completed} icon={<CheckCircle2 />} />
      </section>

      <section className="task-panel">
        <div className="panel-heading"><div><h2>Your tasks</h2><p className="muted">{visibleTasks.length} task{visibleTasks.length === 1 ? '' : 's'} shown</p></div>
          <div className="search-box"><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks..." /></div>
        </div>
        <div className="filters">
          {['All', ...STATUSES].map(status => <button key={status} className={filter === status ? 'filter active' : 'filter'} onClick={() => setFilter(status)}>{status}</button>)}
        </div>
        {error && <p className="error inline-error">{error}</p>}
        {showForm && <form className="task-form" onSubmit={submitTask}>
          <div className="form-title"><h3>{editingId ? 'Edit task' : 'Create a task'}</h3><button type="button" className="icon-button" onClick={() => setShowForm(false)}><X size={18} /></button></div>
          <label>Task title<input required maxLength="120" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Finish project documentation" /></label>
          <label>Description<textarea rows="3" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Add a few details (optional)" /></label>
          <label>Due date<input type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} /></label>
          <div className="form-actions"><button type="button" className="secondary" onClick={() => setShowForm(false)}>Cancel</button><button className="primary" disabled={busy}>{busy ? 'Saving…' : editingId ? 'Save changes' : 'Create task'}</button></div>
        </form>}
        <div className="task-list">
          {visibleTasks.map(task => <article className="task-card" key={task._id}>
            <div className="task-main"><span className={`task-check ${task.status === 'Completed' ? 'done' : ''}`}>{task.status === 'Completed' ? <CheckCircle2 size={20} /> : <Circle size={20} />}</span><div className="task-copy"><h3 className={task.status === 'Completed' ? 'task-done' : ''}>{task.title}</h3>{task.description && <p>{task.description}</p>}{task.dueDate && <small>Due {new Date(task.dueDate).toLocaleDateString()}</small>}</div></div>
            <div className="task-actions"><select aria-label="Task status" value={task.status} onChange={e => updateStatus(task, e.target.value)}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select><button className="icon-button" title="Edit task" onClick={() => openEdit(task)}><Pencil size={17} /></button><button className="icon-button danger" title="Delete task" onClick={() => deleteTask(task._id)}><Trash2 size={17} /></button></div>
          </article>)}
          {visibleTasks.length === 0 && <div className="empty-state"><ClipboardList size={34} /><h3>No tasks found</h3><p>{tasks.length ? 'Try another filter or search term.' : 'Create your first task to get started.'}</p>{tasks.length === 0 && <button className="primary" onClick={openCreate}><Plus size={17} /> Create task</button>}</div>}
        </div>
      </section>
      <footer>TaskFlow <span>·</span> Stay focused. Get things done.</footer>
    </main>
  );
}

function Stat({ label, value, icon }) {
  return <article className="stat-card"><span className="stat-icon">{icon}</span><div><p>{label}</p><strong>{value}</strong></div></article>;
}
