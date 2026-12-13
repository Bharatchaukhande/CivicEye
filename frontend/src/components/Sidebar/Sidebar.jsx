import {
  House,
  Sparkles,
  Megaphone,
  MessagesSquare,
  CircleCheck,
  Clock,
  MapPin,
  UserRound,
  LayoutDashboard,
  ShieldCheck,
  PlusCircle,
  LogIn,
} from "lucide-react";

import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const navigation = [
  {
    label: "Home",
    icon: House,
    value: "ALL",
  },
  {
    label: "Complaints",
    icon: Megaphone,
    value: "COMPLAINT",
  },
  {
    label: "Community Posts",
    icon: MessagesSquare,
    value: "REGULAR",
  },
];

const complaintFilters = [
  {
    label: "Pending Issues",
    icon: Clock,
    value: "PENDING",
  },
  {
    label: "Resolved Issues",
    icon: CircleCheck,
    value: "RESOLVED",
  },
];

export default function Sidebar({
  activeFilter,
  setActiveFilter,
  mobileOpen,
}) {
  const { user, loading } = useAuth();

  const itemClass =
    "flex w-full items-center gap-4 rounded-lg px-4 py-3 text-left text-sm transition hover:bg-surface-hover";

  const renderItem = (item) => {
    const Icon = item.icon;

    return (
      <button
        key={item.value}
        onClick={() => setActiveFilter(item.value)}
        className={`${itemClass} ${
          activeFilter === item.value
            ? "bg-active font-medium"
            : ""
        }`}
      >
        <Icon size={21} />
        {item.label}
      </button>
    );
  };

  return (
    <aside
      className={`fixed top-14 bottom-0 left-0 z-40 w-65 overflow-y-auto border-r border-border bg-bg p-4 text-text
        ${mobileOpen ? "block" : "hidden"} lg:block`}
    >

      {/* Main navigation */}

      <nav className="space-y-1">
        {navigation.map(renderItem)}
        <Link to="/map" className={itemClass}><MapPin size={21}/>Complaint Map</Link>
        {user && <Link to="/ai" className={itemClass}><Sparkles size={21}/>CivicEye AI</Link>}
      </nav>

      <hr className="my-5 border-border" />

      {/* Complaint status filters */}

      <p className="mb-3 px-4 text-xs tracking-widest text-muted">
        COMPLAINT STATUS
      </p>

      <nav className="space-y-1">
        {complaintFilters.map(renderItem)}
      </nav>

      <hr className="my-5 border-border" />

      {/* Role-based navigation */}

      {!loading && (
        <>

          <p className="mb-3 px-4 text-xs tracking-widest text-muted">
            YOUR ACCOUNT
          </p>

          <nav className="space-y-1">

            {/* Guest */}

            {!user && (
              <Link
                to="/login"
                className={itemClass}
              >
                <LogIn size={21} />
                Log in
              </Link>
            )}

            {/* Citizen and representative */}

            {user && user.role !== "ADMIN" && (
              <>

                <Link
                  to={`/profile/${user.userId}`}
                  className={itemClass}
                >
                  <UserRound size={21} />
                  My Profile
                </Link>

                <Link
                  to="/create"
                  className={itemClass}
                >
                  <PlusCircle size={21} />

                  {user.role === "CITIZEN"
                    ? "Create Complaint"
                    : "Create Post"}
                </Link>

              </>
            )}

            {/* Representative dashboard */}

            {user?.role === "REPRESENTATIVE" && (
              <Link
                to="/representative/dashboard"
                className={itemClass}
              >
                <LayoutDashboard size={21} />
                My Dashboard
              </Link>
            )}

            {/* Admin dashboard */}

            {user?.role === "ADMIN" && (
              <Link
                to="/admin"
                className={itemClass}
              >
                <ShieldCheck size={21} />
                Admin Panel
              </Link>
            )}

          </nav>

          <hr className="my-5 border-border" />

        </>
      )}

      {/* Community information */}

      <div className="px-4">

        <div className="flex items-center gap-3 text-sm">
          <MapPin size={20} />
          Your Community
        </div>

        <p className="mt-3 text-xs leading-5 text-muted">
          Discover local issues and connect with
          representatives in your area.
        </p>

      </div>

      {/* Footer */}

      <div className="mt-12 px-4 text-xs text-muted">
        CivicEye © 2026
      </div>

    </aside>
  );
}