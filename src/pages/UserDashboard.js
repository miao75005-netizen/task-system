import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

const s = {
  grid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 32 },
  card: { background: '#fff', borderRadius: 10, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  statNum: { fontSize: 36, fontWeight: 700, color: '#6366f1' },
  statLabel: { color: '#64748b', fontSize: 14, marginTop: 4 },
  section: { background: '#fff', borderRadius: 10, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  sectionTitle: { fontWeight: 600, marginBottom: 16, fontSize: 16 },
  row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f1f5f9' },
  badge: { background: '#dcfce7', color: '#166534', padding: '2px 10px', borderRadius: 20, fontSize: 12 },
  empty: { color: '#94a3b8', fontSize: 14 },
};

export default function UserDashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState({ pending: 0, completedToday: 0, totalCompleted: 0 });
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    if (!profile) return;
    const today = new Date().toISOString().split('T')[0];

    const load = async () => {
      const { data: tasks } = await supabase
        .from('tasks')
        .select('id')
        .eq('is_active', true)
        .or(`assigned_to.eq.${profile.id},assigned_to.is.null`);

      const { data: todayComp } = await supabase
        .from('task_completions')
        .select('id')
        .eq('user_id', profile.id)
        .gte('completed_at', `${today}T00:00:00Z`);

      const { data: allComp } = await supabase
        .from('task_completions')
        .select('id')
        .eq('user_id', profile.id);

      const { data: recentComp } = await supabase
        .from('task_completions')
        .select('id, completed_at, tasks(title)')
        .eq('user_id', profile.id)
        .order('completed_at', { ascending: false })
        .limit(5);

      setStats({
        pending: (tasks?.length ?? 0) - (todayComp?.length ?? 0),
        completedToday: todayComp?.length ?? 0,
        totalCompleted: allComp?.length ?? 0,
      });
      setRecent(recentComp ?? []);
    };

    load();
  }, [profile]);

  return (
    <Layout title="我的總覽">
      <p style={{ color: '#64748b', marginBottom: 24 }}>歡迎回來，{profile?.name} 👋</p>
      <div style={s.grid}>
        <div style={s.card}>
          <div style={{ ...s.statNum, color: stats.pending > 0 ? '#ef4444' : '#6366f1' }}>{stats.pending}</div>
          <div style={s.statLabel}>今日待完成任務</div>
        </div>
        <div style={s.card}>
          <div style={{ ...s.statNum, color: '#10b981' }}>{stats.completedToday}</div>
          <div style={s.statLabel}>今日已完成</div>
        </div>
        <div style={s.card}>
          <div style={s.statNum}>{stats.totalCompleted}</div>
          <div style={s.statLabel}>累計完成次數</div>
        </div>
      </div>

      <div style={s.section}>
        <div style={s.sectionTitle}>最近完成記錄</div>
        {recent.length === 0 ? (
          <p style={s.empty}>尚無完成記錄。<Link to="/tasks">前往完成任務</Link></p>
        ) : (
          recent.map(c => (
            <div key={c.id} style={s.row}>
              <span style={{ fontSize: 14 }}>{c.tasks?.title}</span>
              <span style={s.badge}>{new Date(c.completed_at).toLocaleDateString('zh-TW')}</span>
            </div>
          ))
        )}
      </div>
    </Layout>
  );
}
