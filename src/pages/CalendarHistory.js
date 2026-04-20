import React, { useEffect, useState, useCallback } from 'react';
import Layout from '../components/Layout';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

const s = {
  header: { display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 },
  navBtn: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontSize: 16 },
  monthTitle: { fontSize: 18, fontWeight: 600 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 },
  weekday: { textAlign: 'center', fontSize: 12, color: '#94a3b8', padding: '4px 0', fontWeight: 500 },
  day: { aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8, fontSize: 14, cursor: 'pointer', border: '1px solid transparent' },
  empty: { aspectRatio: '1' },
  detail: { marginTop: 24, background: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  detailTitle: { fontWeight: 600, marginBottom: 12 },
  item: { padding: '8px 0', borderBottom: '1px solid #f1f5f9', fontSize: 14, color: '#374151' },
};

export default function CalendarHistory() {
  const { profile } = useAuth();
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth());
  const [completionMap, setCompletionMap] = useState({});
  const [selected, setSelected] = useState(null);
  const [dayDetail, setDayDetail] = useState([]);

  const loadMonth = useCallback(async () => {
    if (!profile) return;
    const start = new Date(year, month, 1).toISOString();
    const end = new Date(year, month + 1, 0, 23, 59, 59).toISOString();
    const { data } = await supabase
      .from('task_completions')
      .select('completed_at, tasks(title)')
      .eq('user_id', profile.id)
      .gte('completed_at', start)
      .lte('completed_at', end);

    const map = {};
    (data ?? []).forEach(c => {
      const d = c.completed_at.split('T')[0];
      if (!map[d]) map[d] = [];
      map[d].push(c.tasks?.title);
    });
    setCompletionMap(map);
  }, [profile, year, month]);

  useEffect(() => { loadMonth(); }, [loadMonth]);

  const handleDayClick = (dateStr) => {
    setSelected(dateStr);
    setDayDetail(completionMap[dateStr] ?? []);
  };

  const prevMonth = () => {
    if (month === 0) { setYear(y => y - 1); setMonth(11); }
    else setMonth(m => m - 1);
    setSelected(null);
  };

  const nextMonth = () => {
    if (month === 11) { setYear(y => y + 1); setMonth(0); }
    else setMonth(m => m + 1);
    setSelected(null);
  };

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <Layout title="日曆歷程">
      <div style={s.header}>
        <button style={s.navBtn} onClick={prevMonth}>‹</button>
        <span style={s.monthTitle}>{year} 年 {month + 1} 月</span>
        <button style={s.navBtn} onClick={nextMonth}>›</button>
      </div>

      <div style={s.grid}>
        {WEEKDAYS.map(d => <div key={d} style={s.weekday}>{d}</div>)}
        {Array(firstDay).fill(null).map((_, i) => <div key={`e-${i}`} style={s.empty} />)}
        {Array(daysInMonth).fill(null).map((_, i) => {
          const day = i + 1;
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const hasCompletion = !!completionMap[dateStr];
          const isToday = dateStr === todayStr;
          const isSelected = dateStr === selected;
          return (
            <div
              key={day}
              style={{
                ...s.day,
                background: isSelected ? '#6366f1' : hasCompletion ? '#e0e7ff' : '#fff',
                color: isSelected ? '#fff' : isToday ? '#6366f1' : '#1e293b',
                border: isToday && !isSelected ? '2px solid #6366f1' : '1px solid #e2e8f0',
                fontWeight: isToday ? 700 : 400,
              }}
              onClick={() => handleDayClick(dateStr)}
            >
              {day}
            </div>
          );
        })}
      </div>

      {selected && (
        <div style={s.detail}>
          <div style={s.detailTitle}>{selected} 完成記錄</div>
          {dayDetail.length === 0 ? (
            <p style={{ color: '#94a3b8', fontSize: 14 }}>當天無完成記錄</p>
          ) : (
            dayDetail.map((title, i) => <div key={i} style={s.item}>✓ {title}</div>)
          )}
        </div>
      )}
    </Layout>
  );
}
