import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { supabase } from '../lib/supabase';

const s = {
  grid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 32 },
  card: { background: '#fff', borderRadius: 10, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  num: { fontSize: 36, fontWeight: 700, color: '#6366f1' },
  label: { color: '#64748b', fontSize: 13, marginTop: 4 },
  section: { background: '#fff', borderRadius: 10, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  title: { fontWeight: 600, marginBottom: 16, fontSize: 16 },
  row: { display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 14 },
  sub: { color: '#94a3b8', fontSize: 12 },
};

export default function AdminDashboard() {
  const [stats, setStats] = useState({ users: 0, tasks: 0, today: 0, week: 0 });
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString();

    const load = async () => {
      const [{ count: users }, { count: tasks }, { count: todayC }, { count: weekC }] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'user'),
        supabase.from('tasks').select('id', { count: 'exact', head: true }).eq('is_active', true),
        supabase.from('task_completions').select('id', { count: 'exact', head: true }).gte('completed_at', `${today}T00:00:00Z`),
        supabase.from('task_completions').select('id', { count: 'exact', head: true }).gte('completed_at', weekAgo),
      ]);
      setStats({ users: users ?? 0, tasks: tasks ?? 0, today: todayC ?? 0, week: weekC ?? 0 });

      const { data } = await supabase
        .from('task_completions')
        .select('completed_at, profiles(name), tasks(title)')
        .order('completed_at', { ascending: false })
        .limit(8);
      setRecent(data ?? []);
    };
    load();
  }, []);

  return (
    <Layout title="管理總覽">
      <div style={s.grid}>
        <div style={s.card}><div style={s.num}>{stats.users}</div><div style={s.label}>使用者總數</div></div>
        <div style={s.card}><div style={s.num}>{stats.tasks}</div><div style={s.label}>進行中任務</div></div>
        <div style={s.card}><div style={{ ...s.num, color: '#10b981' }}>{stats.today}</div><div style={s.label}>今日完成次數</div></div>
        <div style={s.card}><div style={s.num}>{stats.week}</div><div style={s.label}>本週完成次數</div></div>
      </div>

      <div style={s.section}>
        <div style={s.title}>最新完成記錄</div>
        {recent.map((c, i) => (
          <div key={i} style={s.row}>
            <div>
              <span style={{ fontWeight: 500 }}>{c.profiles?.name}</span>
              <span style={{ color: '#94a3b8' }}> 完成了 </span>
              <span>{c.tasks?.title}</span>
            </div>
            <div style={s.sub}>{new Date(c.completed_at).toLocaleString('zh-TW')}</div>
          </div>
        ))}
        {recent.length === 0 && <p style={{ color: '#94a3b8', fontSize: 14 }}>尚無記錄</p>}
      </div>
    </Layout>
  );
}
