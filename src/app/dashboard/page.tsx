
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart2, Camera, Users } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useStudents } from "@/hooks/use-students";
import { useAttendance } from "@/hooks/use-attendance";
import { format } from "date-fns";

export default function DashboardPage() {
    const { role } = useAuth();
    const { students } = useStudents();
    const { attendanceRecords } = useAttendance();

    const today = format(new Date(), 'yyyy-MM-dd');
    const todayAttendance = attendanceRecords.filter(r => r.date === today && r.status === 'Present');
    const attendancePercentage = students.length > 0 ? Math.round((todayAttendance.length / students.length) * 100) : 0;
    
    const uniqueClasses = new Set(students.map(s => s.class));

    return (
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{students.length}</div>
                        <p className="text-xs text-muted-foreground">across {uniqueClasses.size} classes</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Today's Attendance</CardTitle>
                        <div className="relative flex h-4 w-4 items-center justify-center">
                            <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{attendancePercentage}%</div>
                        <p className="text-xs text-muted-foreground">{todayAttendance.length} of {students.length} students present</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Classes</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{uniqueClasses.size}</div>
                        <p className="text-xs text-muted-foreground">managed in the system</p>
                    </CardContent>
                </Card>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                    <CardDescription>Get started with your daily tasks.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                    <Button asChild className="w-full">
                        <Link href="/dashboard/attendance">
                            <Camera className="mr-2 h-4 w-4" /> Start Attendance
                        </Link>
                    </Button>
                    <Button asChild variant="secondary" className="w-full">
                        <Link href="/dashboard/reports">
                            <BarChart2 className="mr-2 h-4 w-4" /> View Reports
                        </Link>
                    </Button>
                    {role === 'admin' && (
                        <Button asChild variant="secondary" className="w-full">
                            <Link href="/dashboard/students">
                                <Users className="mr-2 h-4 w-4" /> Manage Students
                            </Link>
                        </Button>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
