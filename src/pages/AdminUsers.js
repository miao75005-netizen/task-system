import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { supabase } from '../lib/supabase';

const s = {
  table: { width: '100%', background: '#fff', borderRadius: 10, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', borderCollapse: 'collapse' },
  th: { padding: '12px 16px', background: '#f8fafc', textAlign: 'left', fontSize: 13, fontWeight: 600, color: '#64748b', borderBottom: '1px solid #e2e8f0' },
  td: { padding: '12px 16px', fontSize: 14, borderBottom: '1px solid #f1f5f9' },
  badge: { padding: '2px 10px', borderRadius: 20, fontSize: 12 },
  select: { padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: 6, fontSize: 13 },
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({});

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });
      setUsers(data ?? []);

      const { data: comp } = await supabase
        .from('task_completions')
        .select('user_id');
      const map = {};
      (comp ?? []).forEach(c => { map[c.user_id] = (map[c.user_id] ?? 0) + 1; });
      setStats(map);
    };
    load();
  }, []);

  const changeRole = async (id, role) => {
    await supabase.from('profiles').update({ role }).eq('id', id);
    setUsers(prev => prev.map(u => u.id === id ? { ...u, role } : u));
  };

  return (
    <Layout title="使用者管理">
      <table style={s.table}>
        <thead>
          <tr>
            {['名稱', '電子郵件', '角色', '累計完成', '加入日期'].map(h => <th key={h} style={s.th}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id}>
              <td style={s.td}><strong>{u.name}</strong></td>
              <td style={s.td}>{u.email}</td>
              <td style={s.td}>
                <select
                  style={s.select}
                  value={u.role}
                  onChange={e => changeRole(u.id, e.target.value)}
                >
                  <option value="user">使用者</option>
                  <option value="admin">管理員</option>
                </select>
              </td>
              <td style={s.td}>
                <span style={{ ...s.badge, background: '#e0e7ff', color: '#4338ca' }}>
                  {stats[u.id] ?? 0} 次
                </span>
              </td>
              <td style={s.td}>{new Date(u.created_at).toLocaleDateString('zh-TW')}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {users.length === 0 && <p style={{ color: '#94a3b8', textAlign: 'center', padding: 40 }}>尚無使用者</p>}
    </Layout>
  );
}
