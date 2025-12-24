
"use client";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { UserNav } from "./user-nav";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

const getPageTitle = (pathname: string) => {
  if (pathname.includes('/students')) return 'Student Management';
  if (pathname.includes('/attendance/mode')) return 'Continuous Attendance';
  if (pathname.includes('/attendance')) return 'Attendance Mode';
  if (pathname.includes('/reports')) return 'Attendance Reports';
  return 'Dashboard';
}

export function Header() {
  const pathname = usePathname();
  const { role, setRole } = useAuth();
  const title = getPageTitle(pathname);

  const handleRoleChange = (checked: boolean) => {
    setRole(checked ? 'admin' : 'teacher');
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6 py-4">
      <SidebarTrigger className="sm:hidden" />
      <h1 className="flex-1 text-lg font-semibold md:text-2xl font-headline">
        {title}
      </h1>
      
      <div className="flex items-center space-x-2">
        <Label htmlFor="role-switch" className="text-sm font-medium">Teacher</Label>
        <Switch
          id="role-switch"
          checked={role === 'admin'}
          onCheckedChange={handleRoleChange}
        />
        <Label htmlFor="role-switch" className="text-sm font-medium">Admin</Label>
      </div>

      <UserNav />
    </header>
  );
}
