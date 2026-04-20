import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext({});
export const useAuth = () => useContext(AuthContext);

// 測試用假管理員帳號，正式環境請移除
const DEV_ADMIN_USER = {
  id: 'dev-admin-000',
  email: 'admin@test.local',
  user_metadata: { full_name: '測試管理員' },
};
const DEV_ADMIN_PROFILE = {
  id: 'dev-admin-000',
  email: 'admin@test.local',
  full_name: '測試管理員',
  role: 'admin',
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (userId) => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    setProfile(data);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchProfile(session.user.id);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchProfile(session.user.id);
      else setProfile(null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = (email, password) =>
    supabase.auth.signInWithPassword({ email, password });

  // 測試用：直接以管理員身份登入，不需要 OAuth
  const devSignIn = () => {
    setUser(DEV_ADMIN_USER);
    setProfile(DEV_ADMIN_PROFILE);
  };

  const signOut = async () => {
    // 若是測試假帳號，直接清除即可
    if (user?.id === DEV_ADMIN_USER.id) {
      setUser(null);
      setProfile(null);
      return;
    }
    await supabase.auth.signOut();
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signIn, devSignIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};
