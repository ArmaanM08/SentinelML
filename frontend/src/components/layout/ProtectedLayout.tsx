import type { ReactNode } from 'react';
import { Outlet } from 'react-router-dom';

import { AppSidebar } from './AppSidebar';

export function ProtectedLayout({ children }: { children?: ReactNode }) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.16),_transparent_30%),radial-gradient(circle_at_top_right,_rgba(34,197,94,0.12),_transparent_24%),linear-gradient(180deg,_#09101d_0%,_#050814_100%)] text-slate-100">
      <AppSidebar />
      <div className="min-h-screen lg:pl-80">
        {children ?? <Outlet />}
      </div>
    </div>
  );
}