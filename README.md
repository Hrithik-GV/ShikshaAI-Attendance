# ShikshaAI Attend

ShikshaAI Attend is a web application designed to streamline student attendance in rural schools using face recognition technology. It provides a user-friendly interface for teachers and administrators to manage students, take attendance, and view reports.

## Features

- **Dashboard**: Get a quick overview of total students, today's attendance percentage, and class statistics.
- **Student Management**: Add, edit, and delete student records with support for multiple reference photos.
- **AI-Powered Attendance**:
  - **Continuous Mode**: Live camera feed for real-time, automatic attendance marking.
  - **Multi-Face Detection**: Upload a group photo to quickly count the number of students present.
  - **Face Recognition**: Upload an image to identify and mark specific students as present.
- **Reporting**: View daily attendance logs and export attendance data to CSV.
- **Role-Based Access**: Switch between "Teacher" and "Admin" roles to access different features.

## Tech Stack

- **Framework**: Next.js (App Router)
- **UI**: React, ShadCN, Tailwind CSS
- **AI**: Google Genkit (Gemini)
- **State Management**: React Context & Hooks
- **Styling**: Tailwind CSS
- **Forms**: React Hook Form with Zod for validation

## Getting Started

### Prerequisites

- Node.js (v18 or later)
- npm or yarn

### Running Locally

1.  **Clone the repository:**
    ```bash
    git clone <repository_url>
    cd <repository_directory>
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    Create a `.env` file in the root of your project by copying the example file:
    ```bash
    cp .env.example .env
    ```
    Open the `.env` file and add your Google AI API key:
    ```
    GEMINI_API_KEY="YOUR_API_KEY_HERE"
    ```
    You can get an API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

4.  **Run the AI development server:**
    The Genkit AI flows run on a separate server. Open a terminal and run:
    ```bash
    npm run genkit:dev
    ```
    This will start the Genkit server, typically on port 3400.

5.  **Run the Next.js development server:**
    In a second terminal, run the main application:
    ```bash
    npm run dev
    ```
    This will start the Next.js frontend, which will be accessible at [http://localhost:9002](http://localhost:9002).

Now you can open your browser and start using the application.