import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "../App.jsx";
import Login from "../pages/auth/Login.jsx";
import Register from "../pages/auth/Register.jsx";
import AdminLogin from "../pages/auth/AdminLogin.jsx";
import CreateAdminAccount from "../pages/admin/CreateAdminAccount.jsx";

// Citizen Pages
import Dashboard from "../pages/citizen/Dashboard.jsx";
import ReportIssue from "../pages/citizen/ReportIssue.jsx";
import MyComplaints from "../pages/citizen/MyComplaints.jsx";
import ExploreCity from "../pages/citizen/ExploreCity.jsx";
import Community from "../pages/citizen/Community.jsx";
import ComplaintDetails from "../pages/citizen/ComplaintDetails.jsx";

// Volunteer Pages
import VolunteerApplication from "../pages/volunteer/VolunteerApplication.jsx";
import VolunteerApplications from "../pages/volunteer/VolunteerApplications.jsx";

// Staff Pages
import StaffDashboard from "../pages/staff/StaffDashboard.jsx";
import StaffComplaintDetails from "../pages/staff/StaffComplaintDetails.jsx";

import ProtectedRoute from "./ProtectedRoute.jsx";

const STAFF_ROLES = [
  "volunteer",
  "field_worker",
  "department_officer",
  "district_admin",
  "state_admin",
  "super_admin",
];

const ADMIN_ROLES = [
  "district_admin",
  "state_admin",
  "super_admin",
];

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Separate Admin Login */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Citizen Routes */}
        <Route element={<ProtectedRoute allowedRoles={["citizen"]} />}>
          <Route path="/citizen/dashboard" element={<Dashboard />} />

          <Route path="/citizen/report-issue" element={<ReportIssue />} />

          <Route path="/citizen/my-complaints" element={<MyComplaints />} />

          <Route path="/citizen/explore-city" element={<ExploreCity />} />

          <Route path="/citizen/community" element={<Community />} />

          <Route
            path="/citizen/volunteer-application"
            element={<VolunteerApplication />}
          />

          <Route
            path="/citizen/complaints/:complaintId"
            element={<ComplaintDetails />}
          />
        </Route>

        {/* Staff Routes */}
        <Route element={<ProtectedRoute allowedRoles={STAFF_ROLES} />}>
          <Route path="/staff/dashboard" element={<StaffDashboard />} />

          <Route
            path="/staff/complaints/:complaintId"
            element={<StaffComplaintDetails />}
          />
        </Route>

        {/* Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={ADMIN_ROLES} />}>
          <Route
            path="/admin/volunteer-applications"
            element={<VolunteerApplications />}
          />
        </Route>

        {/* Super Admin Only */}
        <Route element={<ProtectedRoute allowedRoles={["super_admin"]} />}>
          <Route
            path="/admin/create-account"
            element={<CreateAdminAccount />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;