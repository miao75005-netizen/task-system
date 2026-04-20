import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

const s = {
  toolbar: { display: 'flex', justifyContent: 'flex-end', marginBottom: 16 },
  btn: { padding: '8px 18px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 },
  btnSm: { padding: '4px 12px', borderRadius: 6, border: 'none', cursor: 'pointer', fontSize: 13 },
  table: { width: '100%', background: '#fff', borderRadius: 10, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', borderCollapse: 'collapse', overflow: 'hidden' },
  th: { padding: '12px 16px', background: '#f8fafc', textAlign: 'left', fontSize: 13, fontWeight: 600, color: '#64748b', borderBottom: '1px solid #e2e8f0' },
  td: { padding: '12px 16px', fontSize: 14, borderBottom: '1px solid #f1f5f9', verticalAlign: 'middle' },
  modal: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 },
  modalBox: { background: '#fff', borderRadius: 12, padding: 32, width: 480, maxHeight: '90vh', overflowY: 'auto' },
  label: { display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 5, marginTop: 14, color: '#374151' },
  input: { width: '100%', padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, outline: 'none' },
  row: { display: 'flex', gap: 10, marginTop: 20 },
  badge: { padding: '2px 8px', borderRadius: 20, fontSize: 12 },
};

const emptyForm = { title: '', description: '', due_date: '', assigned_to: '', is_active: true };

export default function AdminTasks() {
  const { profile } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    const { data } = await supabase
      .from('tasks')
      .select('*, profiles!tasks_assigned_to_fkey(name)')
      .order('created_at', { ascending: false });
    setTasks(data ?? []);
  };

  useEffect(() => {
    load();
    supabase.from('profiles').select('id, name').eq('role', 'user').then(({ data }) => setUsers(data ?? []));
  }, []);

  const openNew = () => { setForm(emptyForm); setEditing(null); setModal(true); };
  const openEdit = (t) => {
    setForm({ title: t.title, description: t.description ?? '', due_date: t.due_date ?? '', assigned_to: t.assigned_to ?? '', is_active: t.is_active });
    setEditing(t.id);
    setModal(true);
  };

  const save = async () => {
    const payload = { ...form, assigned_to: form.assigned_to || null, created_by: profile.id };
    if (editing) await supabase.from('tasks').update(payload).eq('id', editing);
    else await supabase.from('tasks').insert(payload);
    setModal(false);
    load();
  };

  const del = async (id) => {
    if (!window.confirm('確定刪除此任務？')) return;
    await supabase.from('tasks').delete().eq('id', id);
    load();
  };

  const toggle = async (t) => {
    await supabase.from('tasks').update({ is_active: !t.is_active }).eq('id', t.id);
    load();
  };

  return (
    <Layout title="任務管理">
      <div style={s.toolbar}>
        <button style={s.btn} onClick={openNew}>+ 新增任務</button>
      </div>

      <table style={s.table}>
        <thead>
          <tr>
            {['標題', '指派給', '截止日', '狀態', '操作'].map(h => <th key={h} style={s.th}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {tasks.map(t => (
            <tr key={t.id}>
              <td style={s.td}>
                <div style={{ fontWeight: 500 }}>{t.title}</div>
                {t.description && <div style={{ fontSize: 12, color: '#94a3b8' }}>{t.description}</div>}
              </td>
              <td style={s.td}>{t.profiles?.name ?? '全部使用者'}</td>
              <td style={s.td}>{t.due_date ?? '-'}</td>
              <td style={s.td}>
                <span style={{ ...s.badge, background: t.is_active ? '#dcfce7' : '#f1f5f9', color: t.is_active ? '#166534' : '#64748b' }}>
                  {t.is_active ? '進行中' : '已停用'}
                </span>
              </td>
              <td style={s.td}>
                <button style={{ ...s.btnSm, background: '#f1f5f9', marginRight: 6 }} onClick={() => openEdit(t)}>編輯</button>
                <button style={{ ...s.btnSm, background: t.is_active ? '#fef9c3' : '#dcfce7', marginRight: 6 }} onClick={() => toggle(t)}>
                  {t.is_active ? '停用' : '啟用'}
                </button>
                <button style={{ ...s.btnSm, background: '#fee2e2', color: '#b91c1c' }} onClick={() => del(t.id)}>刪除</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {modal && (
        <div style={s.modal} onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div style={s.modalBox}>
            <h2 style={{ marginBottom: 8, fontSize: 18, fontWeight: 700 }}>{editing ? '編輯任務' : '新增任務'}</h2>
            <label style={s.label}>標題 *</label>
            <input style={s.input} value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            <label style={s.label}>說明</label>
            <textarea style={{ ...s.input, minHeight: 80, resize: 'vertical' }} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            <label style={s.label}>截止日期</label>
            <input style={s.input} type="date" value={form.due_date} onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))} />
            <label style={s.label}>指派給</label>
            <select style={s.input} value={form.assigned_to} onChange={e => setForm(f => ({ ...f, assigned_to: e.target.value }))}>
              <option value="">全部使用者</option>
              {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
            <div style={s.row}>
              <button style={{ ...s.btn, flex: 1 }} onClick={save} disabled={!form.title}>儲存</button>
              <button style={{ ...s.btn, background: '#e2e8f0', color: '#374151', flex: 1 }} onClick={() => setModal(false)}>取消</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
