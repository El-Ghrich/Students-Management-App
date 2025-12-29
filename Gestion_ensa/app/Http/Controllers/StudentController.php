<?php

namespace App\Http\Controllers;

use App\Models\Student;
use Illuminate\Http\Request;

class StudentController extends Controller
{
    /**
     * Display a listing of the students.
     */
    public function index()
    {
        // Return all students, ordered by newest first
        return Student::latest()->paginate(10);
    }

    /**
     * Store a newly created student in storage.
     */
    public function store(Request $request)
    {
        // 1. Validate the incoming data
        $validated = $request->validate([
            'cne' => 'required|unique:students,cne',
            'name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:20',
        ]);

        // 2. Create the student in the database
        $student = Student::create($validated);

        // 3. Return the created student with a 201 (Created) code
        return response()->json($student, 201);
    }

    /**
     * Display the specified student.
     */
    public function show(string $id)
    {
        $student = Student::findOrFail($id);
        return $student;
    }

    /**
     * Update the specified student in storage.
     */
    public function update(Request $request, string $id)
    {
        $student = Student::findOrFail($id);

        // Validate (Note: CNE must be unique, but ignore the current student's ID)
        $validated = $request->validate([
            'cne' => 'required|unique:students,cne,' . $student->id,
            'name' => 'required|string',
            'email' => 'nullable|email',
            'phone' => 'nullable|string',
        ]);

        $student->update($validated);

        return response()->json($student);
    }

    /**
     * Remove the specified student from storage.
     */
    public function destroy(string $id)
    {
        $student = Student::findOrFail($id);
        $student->delete();

        return response()->json(['message' => 'Student deleted successfully']);
    }
}