import AiChat from "./pages/AiChat";
import ComplaintMap from "./pages/ComplaintMap";
import { Routes, Route, Navigate, Outlet } from "react-router-dom";

import Feed from "./pages/Feed";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import CreatePost from "./pages/CreatePost";
import PostDetails from "./pages/PostDetails";
import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";
import RepresentativeDashboard from "./pages/RepresentativeDashboard";
import AdminDashboard from "./pages/AdminDashboard";

import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";

import Navbar from "./components/Navbar/Navbar";

function PageLayout() {
  return <><Navbar /><div className="pt-14"><Outlet /></div></>;
}

export default function App() {
  return (
    <Routes>

      <Route path="/" element={<Feed />} />

      <Route path="/login" element={<Login />} />

      <Route path="/signup" element={<Signup />} />

      <Route element={<PageLayout />}>
      <Route path="/map" element={<ComplaintMap />} />
      <Route path="/ai" element={<ProtectedRoute roles={["CITIZEN", "REPRESENTATIVE", "ADMIN"]}><AiChat /></ProtectedRoute>} />
      <Route
        path="/posts/:postId"
        element={<PostDetails />}
      />

      <Route
        path="/profile/:userId"
        element={<Profile />}
      />

      <Route
        path="/profile/edit"
        element={
          <ProtectedRoute
            roles={["CITIZEN", "REPRESENTATIVE"]}
          >
            <EditProfile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/create"
        element={
          <ProtectedRoute
            roles={["CITIZEN", "REPRESENTATIVE"]}
          >
            <CreatePost />
          </ProtectedRoute>
        }
      />

      <Route
        path="/representative/dashboard"
        element={
          <ProtectedRoute roles={["REPRESENTATIVE"]}>
            <RepresentativeDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={["ADMIN"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      </Route>

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}