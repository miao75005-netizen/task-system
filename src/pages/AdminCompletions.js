import React, { useEffect, useState, useCallback } from 'react';
import Layout from '../components/Layout';
import { supabase } from '../lib/supabase';

const s = {
  filters: { display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' },
  select: { padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, minWidth: 160 },
  input: { padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14 },
  btnClear: { padding: '8px 14px', background: '#f1f5f9', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14 },
  table: { width: '100%', background: '#fff', borderRadius: 10, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', borderCollapse: 'collapse' },
  th: { padding: '12px 16px', background: '#f8fafc', textAlign: 'left', fontSize: 13, fontWeight: 600, color: '#64748b', borderBottom: '1px solid #e2e8f0' },
  td: { padding: '12px 16px', fontSize: 14, borderBottom: '1px solid #f1f5f9' },
  count: { color: '#64748b', fontSize: 13, marginBottom: 12 },
};

export default function AdminCompletions() {
  const [completions, setCompletions] = useState([]);
  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [filterUser, setFilterUser] = useState('');
  const [filterTask, setFilterTask] = useState('');
  const [filterDate, setFilterDate] = useState('');

  useEffect(() => {
    supabase.from('profiles').select('id, name').eq('role', 'user').then(({ data }) => setUsers(data ?? []));
    supabase.from('tasks').select('id, title').then(({ data }) => setTasks(data ?? []));
  }, []);

  const load = useCallback(async () => {
    let query = supabase
      .from('task_completions')
      .select('id, completed_at, notes, profiles(name), tasks(title)')
      .order('completed_at', { ascending: false })
      .limit(200);

    if (filterUser) query = query.eq('user_id', filterUser);
    if (filterTask) query = query.eq('task_id', filterTask);
    if (filterDate) {
      query = query
        .gte('completed_at', `${filterDate}T00:00:00Z`)
        .lte('completed_at', `${filterDate}T23:59:59Z`);
    }

    const { data } = await query;
    setCompletions(data ?? []);
  }, [filterUser, filterTask, filterDate]);

  useEffect(() => { load(); }, [load]);

  const clear = () => { setFilterUser(''); setFilterTask(''); setFilterDate(''); };

  return (
    <Layout title="完成記錄">
      <div style={s.filters}>
        <select style={s.select} value={filterUser} onChange={e => setFilterUser(e.target.value)}>
          <option value="">所有使用者</option>
          {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
        <select style={s.select} value={filterTask} onChange={e => setFilterTask(e.target.value)}>
          <option value="">所有任務</option>
          {tasks.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
        </select>
        <input style={s.input} type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} />
        {(filterUser || filterTask || filterDate) && (
          <button style={s.btnClear} onClick={clear}>清除篩選</button>
        )}
      </div>

      <div style={s.count}>共 {completions.length} 筆記錄</div>

      <table style={s.table}>
        <thead>
          <tr>
            {['使用者', '任務', '完成時間', '備註'].map(h => <th key={h} style={s.th}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {completions.map(c => (
            <tr key={c.id}>
              <td style={s.td}>{c.profiles?.name}</td>
              <td style={s.td}>{c.tasks?.title}</td>
              <td style={s.td}>{new Date(c.completed_at).toLocaleString('zh-TW')}</td>
              <td style={{ ...s.td, color: '#94a3b8' }}>{c.notes ?? '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {completions.length === 0 && <p style={{ color: '#94a3b8', textAlign: 'center', padding: 40 }}>無符合條件的記錄</p>}
    </Layout>
  );
}
