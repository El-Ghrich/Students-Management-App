import { useEffect, useState } from "react"
import axios from "axios";
import { useNavigate } from "react-router-dom";
import StudentModal from "../components/StudentModal";  

export default function Students() {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalLoading, setModalLoading] = useState(false);
    const [modalError, setModalError] = useState("");

    const [editingStudent, setEditingStudent] = useState(null); // Null = Create Mode
    const navigate = useNavigate();


    useEffect(() => {
        fetchStudents(currentPage);
    }, [currentPage])

    const fetchStudents = async (page) => {
    try {
      // Get the token we saved during login
      const token = localStorage.getItem("ACCESS_TOKEN");

      // Make the request to Laravel
      // IMPORTANT: We must send the token in the Header!
      const response = await axios.get(`http://localhost:8000/api/students?page=${page}`, {
        headers: {
          Authorization: `Bearer ${token}` 
        }
      });

      setStudents(response.data.data);
      console.log(response.data)
      setTotalPages(response.data.last_page);
    } catch (err) {
      console.error(err);
      if (err.response && err.response.status === 401) {
        // If token is invalid (expired), kick user to login
        navigate("/");
      } else {
        setError("Failed to load students. Is the backend running?");
      }
    } finally {
      setLoading(false);
    }
  };
    const handleCreateStudent = async (studentData) => {
    setModalLoading(true);
    setModalError("");
    
    try {
      const token = localStorage.getItem("ACCESS_TOKEN");
      
      // POST request to create student
      await axios.post("http://localhost:8000/api/students", studentData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Success! 
      setIsModalOpen(false); // Close modal
      fetchStudents(1);      // Refresh list (go back to page 1 to see new item)
      
    } catch (err) {
      // Handle Validation Errors (e.g. "CNE already taken")
      if (err.response && err.response.data.message) {
        setModalError(err.response.data.message);
      } else {
        setModalError("Something went wrong.");
      }
    } finally {
      setModalLoading(false);
    }
  };
    const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student?")) return;

    try {
      const token = localStorage.getItem("ACCESS_TOKEN");
      
      // 2. Send DELETE request to Laravel
      await axios.delete(`http://localhost:8000/api/students/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // 3. Refresh the list
      // We stay on the current page to keep the user context
      fetchStudents(currentPage);

    } catch (err) {
      console.error(err);
      alert("Failed to delete student.");
    }
  };
  const handleLogout = async () => {
    const token = localStorage.getItem("ACCESS_TOKEN");
    try {
       await axios.post("http://localhost:8000/api/logout", {}, {
         headers: { Authorization: `Bearer ${token}` }
       });
    } catch (e) {
       console.log("Logout error", e);
    }
    // Clear local storage and go home
    localStorage.removeItem("ACCESS_TOKEN");
    localStorage.removeItem("USER_NAME");
    navigate("/");
  };
  const handleUpdateStudent = async (studentData) => {
    setModalLoading(true);
    setModalError("");
    
    try {
      const token = localStorage.getItem("ACCESS_TOKEN");
      
      // PUT request to update (notice the ID in the URL)
      await axios.put(`http://localhost:8000/api/students/${editingStudent.id}`, studentData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setIsModalOpen(false);
      setEditingStudent(null); // Reset mode
      fetchStudents(currentPage); // Refresh list
      
    } catch (err) {
      if (err.response && err.response.data.message) {
        setModalError(err.response.data.message);
      } else {
        setModalError("Update failed.");
      }
    } finally {
      setModalLoading(false);
    }
  };
  const handleSave = (data) => {
      if (editingStudent) {
          handleUpdateStudent(data);
      } else {
          handleCreateStudent(data);
      }
  };

  if (loading) return <div className="p-10 text-center">Loading...</div>;
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-800">Student Management</h1>
          <div className="flex gap-4">
             <button 
               className="rounded-md bg-green-600 px-4 py-2 text-white hover:bg-green-700"
               onClick={() =>{
                setEditingStudent(null) 
                setIsModalOpen(true)}
            } 
             >
               + Add Student
             </button>
             <button 
               onClick={handleLogout}
               className="rounded-md bg-red-500 px-4 py-2 text-white hover:bg-red-600"
             >
               Logout
             </button>
          </div>
        </div>

        {/* Error Message */}
        {error && <div className="mb-4 rounded bg-red-100 p-3 text-red-700">{error}</div>}

        {/* Table */}
        <div className="overflow-hidden rounded-lg bg-white shadow">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">CNE</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {students.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-6 text-center text-gray-500">
                    No students found. Add one to get started!
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-6 py-4 font-medium text-gray-900">{student.cne}</td>
                    <td className="whitespace-nowrap px-6 py-4 text-gray-700">{student.name}</td>
                    <td className="whitespace-nowrap px-6 py-4 text-gray-500">{student.email}</td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium">
                      <button 
                      onClick={() => {
                        setEditingStudent(student); // Ensure we are in Create Mode
                        setIsModalOpen(true);
                    }}
                      className="mr-4 text-indigo-600 hover:text-indigo-900">
                        Edit</button>
                      <button 
                      onClick={() => handleDelete(student.id)}
                      className="text-red-600 hover:text-red-900">Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {/* Pagination Controls */}
        <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow">
            <span className="text-gray-600">
                Page {currentPage} of {totalPages}
            </span>
            <div className="flex gap-2">
                <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => prev - 1)}
                    className="px-4 py-2 border rounded bg-white hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Previous
                </button>
                <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(prev => prev + 1)}
                    className="px-4 py-2 border rounded bg-white hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Next
                </button>
            </div>
        </div>
        <StudentModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSave}
        loading={modalLoading}
        error={modalError}
        initialData={editingStudent}
      />
      </div>
    </div>
  );
}
