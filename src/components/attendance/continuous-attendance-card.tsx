"use client";

import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Video } from "lucide-react";

export function ContinuousAttendanceCard() {
    return (
        <Card className="bg-primary/10 border-primary">
            <CardHeader>
                <CardTitle>Continuous Attendance Mode</CardTitle>
                <CardDescription>Activate the camera for real-time, continuous attendance scanning. The system will periodically capture images and mark attendance automatically.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex items-center justify-center text-primary">
                    <Video className="w-16 h-16" />
                </div>
            </CardContent>
            <CardFooter>
                <Button asChild className="w-full">
                    <Link href="/dashboard/attendance/mode">
                        Start Continuous Scanning
                    </Link>
                </Button>
            </CardFooter>
        </Card>
    );
}
