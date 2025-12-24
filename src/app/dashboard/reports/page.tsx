
"use client";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarIcon, Download } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { AttendanceChart } from "@/components/reports/attendance-chart";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useAttendance } from "@/hooks/use-attendance";
import { useStudents } from "@/hooks/use-students";
import { useToast } from "@/hooks/use-toast";

export default function ReportsPage() {
    const [date, setDate] = useState<Date | undefined>(new Date());
    const { attendanceRecords } = useAttendance();
    const { students } = useStudents();
    const { toast } = useToast();

    const selectedDateString = date ? format(date, 'yyyy-MM-dd') : '';

    const dailyData = students.map(student => {
        const record = attendanceRecords.find(r => r.studentName === student.name && r.date === selectedDateString);
        return {
            student: student.name,
            status: record ? record.status : 'Absent'
        };
    });

    const handleExport = () => {
        if (attendanceRecords.length === 0) {
            toast({
                variant: "destructive",
                title: "No Data to Export",
                description: "There are no attendance records to export.",
            });
            return;
        }
    
        const headers = ["Student Name", "Date", "Status"];
        // Helper to wrap each field in quotes to handle commas and ensure proper formatting
        const formatRow = (record: { studentName: string, date: string, status: string }) => {
            const studentName = `"${record.studentName.replace(/"/g, '""')}"`;
            const date = `"${format(new Date(record.date), 'yyyy-MM-dd')}"`; // Ensure consistent date format
            const status = `"${record.status}"`;
            return [studentName, date, status].join(',');
        };
    
        const csvContent = [
            headers.join(','),
            ...attendanceRecords.map(formatRow)
        ].join('\n');
    
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', 'attendance-report.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        toast({
            title: "Export Successful",
            description: "The attendance report has been downloaded.",
        });
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader className="flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div>
                        <CardTitle>Attendance Trend</CardTitle>
                        <CardDescription>Weekly attendance overview.</CardDescription>
                    </div>
                    <Button onClick={handleExport}>
                        <Download className="mr-2 h-4 w-4" /> Export All
                    </Button>
                </CardHeader>
                <CardContent>
                    <AttendanceChart />
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div>
                        <CardTitle>Daily Attendance Log</CardTitle>
                        <CardDescription>Detailed log for a selected date.</CardDescription>
                    </div>
                     <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                variant={"outline"}
                                className={cn("w-full md:w-[240px] justify-start text-left font-normal", !date && "text-muted-foreground")}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {date ? format(date, "PPP") : <span>Pick a date</span>}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="end">
                            <Calendar mode="single" selected={date} onSelect={setDate} initialFocus />
                        </PopoverContent>
                    </Popover>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Student</TableHead>
                                <TableHead className="text-right">Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {dailyData.length > 0 ? dailyData.map(record => (
                                <TableRow key={record.student}>
                                    <TableCell className="font-medium">{record.student}</TableCell>
                                    <TableCell className="text-right">
                                        <Badge variant={record.status === 'Present' ? 'default' : 'destructive'} className={cn(record.status === 'Present' && 'bg-green-600')}>{record.status}</Badge>
                                    </TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={2} className="h-24 text-center">No students to display.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
