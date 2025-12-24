import { MultiFaceDetectionCard } from "@/components/attendance/multi-face-detection-card";
import { FaceRecognitionCard } from "@/components/attendance/face-recognition-card";
import { ContinuousAttendanceCard } from "@/components/attendance/continuous-attendance-card";

export default function AttendancePage() {
    return (
        <div className="space-y-8">
            <ContinuousAttendanceCard />
            <div className="grid gap-8 lg:grid-cols-1 xl:grid-cols-2">
                <MultiFaceDetectionCard />
                <FaceRecognitionCard />
            </div>
        </div>
    );
}
