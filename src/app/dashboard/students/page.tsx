
"use client";

import { useAuth } from "@/hooks/use-auth";
import { StudentDataTable } from "@/components/student-management/student-data-table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TriangleAlert } from "lucide-react";
import { useStudents } from "@/hooks/use-students";

export default function StudentsPage() {
    const { role } = useAuth();
    const { students } = useStudents();

    if (role !== 'admin') {
        return (
            <Card className="w-full max-w-md mx-auto mt-10">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><TriangleAlert className="text-destructive"/> Access Denied</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>You do not have permission to view this page. Please switch to the Admin role to manage students.</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <StudentDataTable data={students} />
    );
}
