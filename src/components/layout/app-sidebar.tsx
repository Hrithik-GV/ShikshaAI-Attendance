
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sidebar, SidebarHeader, SidebarContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/use-auth";
import { Activity, BarChart2, Camera, LayoutDashboard, LogOut, Users } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export function AppSidebar() {
  const { user, role, logout } = useAuth();
  const pathname = usePathname();

  const navItems = [
    { href: "/dashboard", icon: <LayoutDashboard />, label: "Dashboard" },
    ...(role === "admin"
      ? [{ href: "/dashboard/students", icon: <Users />, label: "Students" }]
      : []),
    { href: "/dashboard/attendance", icon: <Camera />, label: "Attendance" },
    { href: "/dashboard/reports", icon: <BarChart2 />, label: "Reports" },
  ];

  if (!user) return null;

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2 p-2">
          <Activity className="w-8 h-8 text-primary" />
          <h1 className="text-xl font-headline font-semibold">
              ShikshaAI Attend
          </h1>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <Link href={item.href}>
                <SidebarMenuButton
                  isActive={pathname === item.href || (pathname.startsWith(item.href) && item.href !== '/dashboard')}
                  tooltip={{ children: item.label }}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <Separator className="my-1" />
      <SidebarFooter>
          <div className="flex items-center gap-3 p-2">
              <Avatar>
                  <AvatarImage src={user.photoURL || undefined} alt={user.displayName || ""} data-ai-hint="person" />
                  <AvatarFallback>{user.displayName?.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col overflow-hidden">
                  <span className="text-sm font-semibold truncate">{user.displayName}</span>
                  <span className="text-xs text-muted-foreground truncate">{user.email}</span>
              </div>
          </div>
          <SidebarMenu>
              <SidebarMenuItem>
                  <SidebarMenuButton onClick={logout} tooltip={{ children: "Logout" }}>
                      <LogOut />
                      <span>Logout</span>
                  </SidebarMenuButton>
              </SidebarMenuItem>
          </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
