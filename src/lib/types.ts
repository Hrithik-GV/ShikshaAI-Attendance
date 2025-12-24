export type Student = {
    id: string;
    rollNumber: string;
    name: string;
    class: string;
    referencePhotoUrl: string;
    referencePhotos: string[];
};

export type AttendanceRecord = {
    studentName: string;
    date: string; // YYYY-MM-DD
    status: 'Present' | 'Absent';
}
