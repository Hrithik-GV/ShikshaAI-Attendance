# ShikshaAI Attend - Technical Blueprint

- **Framework**: Next.js with the App Router for a modern, performant React application.
- **UI Components**: ShadCN for a pre-built, accessible, and themeable component library.
- **Styling**: Tailwind CSS for a utility-first styling approach.
- **Secure Authentication**: An authentication service to ensure secure access for teachers and admins using email and password.
- **Role-Based Access**: Differentiated dashboards based on user roles (Teacher/Admin) for streamlined access to relevant features.
- **Student Management**: Enable admins to add, edit, and delete student records, including names, roll numbers, classes, and reference photos, stored securely in a cloud database and object storage.
- **AI-Powered Attendance Mode**: Initiate attendance mode using the device camera, leveraging Google's generative AI for real-time face detection and recognition. The tool compares live faces against stored reference photos to automatically mark attendance, preventing duplicate entries per session. Use the tool to check for multiple faces in order to determine the number of present students.
- **Offline Attendance Caching**: Implement local caching to ensure attendance data is stored even when offline, syncing automatically to the cloud once internet connectivity is restored.
- **Real-time Attendance Tracking**: Log attendance records, including student details, class information, and timestamps, directly into the database for immediate access and reporting.
- **State Management**: Utilize React Context and Hooks for managing global state like user authentication and student data.
- **Form Handling**: React Hook Form with Zod for robust form validation and management.
