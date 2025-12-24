"use client";
import { Student } from "@/lib/types";
import { useState, createContext, useContext, useMemo } from "react";
import { studentReferences as initialStudents } from "@/lib/students";

type StudentContextType = {
    students: Student[];
    addStudent: (student: Student) => void;
    updateStudent: (student: Student) => void;
    deleteStudent: (studentId: string) => void;
};

const StudentContext = createContext<StudentContextType | undefined>(undefined);

export const StudentProvider = ({ children }: { children: React.ReactNode }) => {
    const [students, setStudents] = useState<Student[]>(initialStudents);

    const addStudent = (newStudent: Student) => {
        setStudents(prev => [...prev, newStudent]);
    };

    const updateStudent = (updatedStudent: Student) => {
        setStudents(prev => prev.map(s => s.id === updatedStudent.id ? updatedStudent : s));
    };

    const deleteStudent = (studentId: string) => {
        setStudents(prev => prev.filter(s => s.id !== studentId));
    }

    const value = useMemo(() => ({
        students,
        addStudent,
        updateStudent,
        deleteStudent,
    }), [students]);

    return (
        <StudentContext.Provider value={value}>
            {children}
        </StudentContext.Provider>
    );
};

export const useStudents = () => {
    const context = useContext(StudentContext);
    if (!context) {
        throw new Error('useStudents must be used within a StudentProvider');
    }
    return context;
};
