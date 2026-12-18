import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { AdminTabs } from '@/components/AdminTabs';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');

  return (
    <div className="min-h-screen bg-white text-black">
      <AdminTabs />
      {children}
    </div>
  );
}
