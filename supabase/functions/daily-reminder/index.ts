import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

serve(async () => {
  const today = new Date().toISOString().split('T')[0];

  const { data: users } = await supabase
    .from('profiles')
    .select('id, email, name')
    .eq('role', 'user');

  const { data: completedToday } = await supabase
    .from('task_completions')
    .select('user_id')
    .gte('completed_at', `${today}T00:00:00Z`);

  const completedUserIds = new Set((completedToday ?? []).map((c: any) => c.user_id));

  const pending = (users ?? []).filter((u: any) => !completedUserIds.has(u.id));

  for (const user of pending) {
    const { data: tasks } = await supabase
      .from('tasks')
      .select('title')
      .eq('is_active', true)
      .or(`assigned_to.eq.${user.id},assigned_to.is.null`);

    if (!tasks || tasks.length === 0) continue;

    console.log(`提醒 ${user.name} (${user.email}): 今日尚有 ${tasks.length} 項任務未完成`);

    // 如需實際發送 Email，可在此整合 Resend / SendGrid
    // await sendEmail(user.email, tasks);
  }

  return new Response(
    JSON.stringify({ reminded: pending.length, date: today }),
    { headers: { 'Content-Type': 'application/json' } }
  );
});
