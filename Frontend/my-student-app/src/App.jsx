
import './App.css'
import Login from './pages/LoginPage'
import { BrowserRouter, Routes, Route ,Navigate } from 'react-router-dom'
import PrivateRoute from './components/PrivateRoute'
import Students from "./pages/Students";


function App() {

  return (
    <BrowserRouter>
    <Routes>
      {/* Default route is Login */}
        <Route path="/" element={<Login />} />
        <Route element={<PrivateRoute />}>
          <Route path="/students" element={<Students />} />
        </Route>
        <Route path="*" element={<Navigate to="/" />} />
    </Routes>
    </BrowserRouter>
  )
}

export default App
