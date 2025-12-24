"use client";
import React, { useState, useMemo } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PlusCircle, MoreHorizontal, Edit, Trash2 } from "lucide-react";
import { StudentForm } from "./student-form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { Student } from "@/lib/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "../ui/scroll-area";
import { useStudents } from "@/hooks/use-students";

interface StudentDataTableProps { data: Student[] }

export function StudentDataTable({ data }: StudentDataTableProps) {
  const { addStudent, updateStudent, deleteStudent } = useStudents();
  const [filter, setFilter] = useState("");
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editStudent, setEditStudent] = useState<Student | undefined>(undefined);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  const filteredData = useMemo(() =>
    data.filter(student => student.name.toLowerCase().includes(filter.toLowerCase())),
    [data, filter]
  );
  
  const handleAddStudent = (newStudentData: Omit<Student, 'id' | 'referencePhotoUrl'> & { referencePhotos: string[] }) => {
    const newStudent: Student = {
        ...newStudentData,
        id: (data.length + 1).toString(),
        referencePhotoUrl: newStudentData.referencePhotos[0] || 'https://picsum.photos/seed/placeholder/50/50',
    };
    addStudent(newStudent);
  };

  const handleUpdateStudent = (updatedStudentData: Student) => {
    updateStudent(updatedStudentData);
  };


  const handleEdit = (student: Student) => {
    setEditStudent(student);
    setEditDialogOpen(true);
  };
  
  const handleDelete = (studentId: string) => {
    deleteStudent(studentId);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
            <div>
                <CardTitle>Students List</CardTitle>
                <CardDescription>View, add, edit, or delete student records.</CardDescription>
            </div>
            <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
                <DialogTrigger asChild>
                    <Button><PlusCircle className="mr-2 h-4 w-4" /> Add Student</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <ScrollArea className="max-h-[80vh]">
                    <div className="p-6">
                      <DialogHeader>
                          <DialogTitle>Add New Student</DialogTitle>
                          <DialogDescription>
                              Fill in the details below to add a new student. Click save when you're done.
                          </DialogDescription>
                      </DialogHeader>
                      <StudentForm setOpen={setAddDialogOpen} onSave={handleAddStudent} />
                    </div>
                  </ScrollArea>
                </DialogContent>
            </Dialog>
        </div>
         <div className="mt-4">
            <Input
              placeholder="Filter by name..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="max-w-sm"
            />
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Photo</TableHead>
                <TableHead>Roll Number</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Class</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.length ? filteredData.map((student) => (
                <TableRow key={student.id}>
                  <TableCell>
                    <Avatar>
                      <AvatarImage src={student.referencePhotoUrl} alt={student.name} data-ai-hint="student portrait" />
                      <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                  </TableCell>
                  <TableCell>{student.rollNumber}</TableCell>
                  <TableCell className="font-medium">{student.name}</TableCell>
                  <TableCell>{student.class}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => handleEdit(student)}>
                          <Edit className="mr-2 h-4 w-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => handleDelete(student.id)}>
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">No students found.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
            <DialogContent className="sm:max-w-[425px]">
              <ScrollArea className="max-h-[80vh]">
                <div className="p-6">
                  <DialogHeader>
                      <DialogTitle>Edit Student</DialogTitle>
                      <DialogDescription>
                          Update the student's details below. Click save when you're done.
                      </DialogDescription>
                  </DialogHeader>
                  <StudentForm student={editStudent} setOpen={setEditDialogOpen} onSave={handleUpdateStudent} />
                </div>
              </ScrollArea>
            </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
