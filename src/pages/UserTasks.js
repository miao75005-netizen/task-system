import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

const s = {
  card: { background: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', marginBottom: 12, display: 'flex', alignItems: 'flex-start', gap: 16 },
  title: { fontWeight: 600, fontSize: 15, marginBottom: 4 },
  desc: { color: '#64748b', fontSize: 13 },
  due: { fontSize: 12, color: '#94a3b8', marginTop: 4 },
  checkbox: { width: 22, height: 22, accentColor: '#6366f1', cursor: 'pointer', flexShrink: 0, marginTop: 2 },
  done: { textDecoration: 'line-through', color: '#94a3b8' },
  badge: { fontSize: 11, padding: '2px 8px', borderRadius: 20, background: '#dcfce7', color: '#166534', marginLeft: 8 },
  empty: { color: '#94a3b8', textAlign: 'center', padding: 40 },
};

export default function UserTasks() {
  const { profile } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [completedIds, setCompletedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (!profile) return;
    const load = async () => {
      const { data: taskData } = await supabase
        .from('tasks')
        .select('*')
        .eq('is_active', true)
        .or(`assigned_to.eq.${profile.id},assigned_to.is.null`)
        .order('created_at', { ascending: false });

      const { data: compData } = await supabase
        .from('task_completions')
        .select('task_id')
        .eq('user_id', profile.id)
        .gte('completed_at', `${today}T00:00:00Z`);

      setTasks(taskData ?? []);
      setCompletedIds(new Set((compData ?? []).map(c => c.task_id)));
      setLoading(false);
    };
    load();
  }, [profile, today]);

  const toggle = async (task) => {
    if (completedIds.has(task.id)) {
      await supabase
        .from('task_completions')
        .delete()
        .eq('task_id', task.id)
        .eq('user_id', profile.id)
        .gte('completed_at', `${today}T00:00:00Z`);
      setCompletedIds(prev => { const s = new Set(prev); s.delete(task.id); return s; });
    } else {
      await supabase.from('task_completions').insert({ task_id: task.id, user_id: profile.id });
      setCompletedIds(prev => new Set([...prev, task.id]));
    }
  };

  if (loading) return <Layout title="我的任務"><p>載入中...</p></Layout>;

  return (
    <Layout title="我的任務">
      <p style={{ color: '#64748b', marginBottom: 24, fontSize: 14 }}>
        今日完成：{completedIds.size} / {tasks.length}
      </p>
      {tasks.length === 0 ? (
        <div style={s.empty}>目前沒有指派給您的任務</div>
      ) : (
        tasks.map(task => {
          const done = completedIds.has(task.id);
          return (
            <div key={task.id} style={{ ...s.card, opacity: done ? 0.7 : 1 }}>
              <input type="checkbox" style={s.checkbox} checked={done} onChange={() => toggle(task)} />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ ...s.title, ...(done ? s.done : {}) }}>{task.title}</span>
                  {done && <span style={s.badge}>已完成</span>}
                </div>
                {task.description && <div style={{ ...s.desc, ...(done ? s.done : {}) }}>{task.description}</div>}
                {task.due_date && <div style={s.due}>截止：{task.due_date}</div>}
              </div>
            </div>
          );
        })
      )}
    </Layout>
  );
}
