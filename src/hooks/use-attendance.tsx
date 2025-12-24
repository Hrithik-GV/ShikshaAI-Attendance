
"use client";
import { useState, createContext, useContext, useMemo, useCallback } from "react";

type AttendanceStatus = 'Present' | 'Absent';

type AttendanceRecord = {
    studentName: string;
    date: string; // YYYY-MM-DD
    status: AttendanceStatus;
};

type AttendanceContextType = {
    attendanceRecords: AttendanceRecord[];
    addAttendanceRecord: (record: Omit<AttendanceRecord, 'status'> & { status: AttendanceStatus }) => void;
};

const AttendanceContext = createContext<AttendanceContextType | undefined>(undefined);

const initialAttendance: AttendanceRecord[] = [];


export const AttendanceProvider = ({ children }: { children: React.ReactNode }) => {
    const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(initialAttendance);

    const addAttendanceRecord = useCallback((newRecord: AttendanceRecord) => {
        setAttendanceRecords(prev => {
            // Prevent duplicate entries for the same student on the same day
            const existingRecordIndex = prev.findIndex(
                r => r.studentName === newRecord.studentName && r.date === newRecord.date
            );

            if (existingRecordIndex !== -1) {
                const updatedRecords = [...prev];
                // Update status if it's different
                if(updatedRecords[existingRecordIndex].status !== newRecord.status) {
                    updatedRecords[existingRecordIndex] = newRecord;
                    return updatedRecords;
                }
                return prev; // No change if record is identical
            } else {
                return [...prev, newRecord];
            }
        });
    }, []);

    const value = useMemo(() => ({
        attendanceRecords,
        addAttendanceRecord,
    }), [attendanceRecords, addAttendanceRecord]);

    return (
        <AttendanceContext.Provider value={value}>
            {children}
        </AttendanceContext.Provider>
    );
};

export const useAttendance = () => {
    const context = useContext(AttendanceContext);
    if (!context) {
        throw new Error('useAttendance must be used within an AttendanceProvider');
    }
    return context;
};
