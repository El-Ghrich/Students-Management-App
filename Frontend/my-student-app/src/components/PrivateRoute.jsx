import { Navigate, Outlet } from "react-router-dom";

export default function PrivateRoute() {
  // Check if our "VIP Wristband" exists in local storage
  const token = localStorage.getItem("ACCESS_TOKEN");

  // If token exists, let them see the child pages (Outlet)
  // If not, kick them to the Login page ("/")
  return token ? <Outlet /> : <Navigate to="/" />;
}