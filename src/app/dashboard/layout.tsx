

import { AppSidebar } from "@/components/layout/app-sidebar";
import { Header } from "@/components/layout/header";
import { SidebarProvider } from "@/components/ui/sidebar";
import { StudentProvider } from "@/hooks/use-students";
import { AttendanceProvider } from "@/hooks/use-attendance";
import { ProtectedRoute } from "@/hooks/use-auth";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <StudentProvider>
        <AttendanceProvider>
          <SidebarProvider>
              <AppSidebar />
              <main className="min-h-svh flex-1 flex-col bg-muted/40 peer-[[data-variant=inset]]:rounded-l-xl">
                <Header />
                <div className="flex-1 gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
                  {children}
                </div>
              </main>
          </SidebarProvider>
        </AttendanceProvider>
      </StudentProvider>
    </ProtectedRoute>
  );
}

