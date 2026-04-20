import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const s = {
  wrapper: { display: 'flex', minHeight: '100vh' },
  sidebar: { width: 220, background: '#1e293b', color: '#fff', display: 'flex', flexDirection: 'column', padding: '24px 0' },
  logo: { padding: '0 20px 24px', fontSize: 18, fontWeight: 700, borderBottom: '1px solid #334155' },
  nav: { flex: 1, paddingTop: 16 },
  link: { display: 'block', padding: '10px 20px', color: '#94a3b8', textDecoration: 'none', fontSize: 14 },
  activeLink: { color: '#fff', background: '#334155', borderLeft: '3px solid #6366f1' },
  userInfo: { padding: '16px 20px', borderTop: '1px solid #334155', fontSize: 13, color: '#94a3b8' },
  signOut: { marginTop: 8, background: 'none', border: '1px solid #475569', color: '#94a3b8', padding: '6px 12px', borderRadius: 4, cursor: 'pointer', fontSize: 13, width: '100%' },
  main: { flex: 1, overflow: 'auto' },
  header: { background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '16px 32px', fontSize: 18, fontWeight: 600 },
  content: { padding: 32 },
};

const NavItem = ({ to, children }) => (
  <NavLink to={to} style={({ isActive }) => ({ ...s.link, ...(isActive ? s.activeLink : {}) })}>
    {children}
  </NavLink>
);

export default function Layout({ children, title }) {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div style={s.wrapper}>
      <aside style={s.sidebar}>
        <div style={s.logo}>任務管理系統</div>
        <nav style={s.nav}>
          {profile?.role === 'admin' ? (
            <>
              <NavItem to="/admin">總覽</NavItem>
              <NavItem to="/admin/tasks">任務管理</NavItem>
              <NavItem to="/admin/users">使用者管理</NavItem>
              <NavItem to="/admin/completions">完成記錄</NavItem>
            </>
          ) : (
            <>
              <NavItem to="/dashboard">我的總覽</NavItem>
              <NavItem to="/tasks">我的任務</NavItem>
              <NavItem to="/calendar">日曆歷程</NavItem>
            </>
          )}
        </nav>
        <div style={s.userInfo}>
          <div>{profile?.name}</div>
          <div style={{ fontSize: 11, marginTop: 2 }}>{profile?.role === 'admin' ? '管理員' : '使用者'}</div>
          <button style={s.signOut} onClick={handleSignOut}>登出</button>
        </div>
      </aside>
      <main style={s.main}>
        {title && <div style={s.header}>{title}</div>}
        <div style={s.content}>{children}</div>
      </main>
    </div>
  );
}
