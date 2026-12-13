import UserAvatar from "../UserAvatar/UserAvatar";
import { useEffect, useRef, useState } from "react";

import {
  Eye,
  Search,
  Plus,
  Sun,
  Moon,
  UserCircle,
  Menu,
  ChevronDown,
  UserRound,
  Pencil,
  LogOut,
  LayoutDashboard,
  ShieldCheck,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";

import useTheme from "../../hooks/useTheme";
import { useAuth } from "../../context/AuthContext";

export default function Navbar({
  search = "",
  setSearch,
  onMenuClick,
  onCreate,
}) {
  const { theme, toggleTheme } = useTheme();
  const { user, logout, loading } = useAuth();

  const navigate = useNavigate();

  const [dropdownOpen, setDropdownOpen] = useState(false);

  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setDropdownOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  function handleCreate() {
    if (!user) {
      navigate("/login");
      return;
    }

    if (user.role === "ADMIN") return;

    if (onCreate) {
      onCreate();
    } else {
      navigate("/create");
    }
  }

  function handleLogout() {
    setDropdownOpen(false);
    logout();
    navigate("/", { replace: true });
  }

  const menuItemClass =
    "flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm hover:bg-surface-hover";

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-14 border-b border-border bg-bg text-text">

      <div className="flex h-full items-center justify-between gap-4 px-4">

        {/* Logo */}

        <div className="flex shrink-0 items-center gap-3">

          {onMenuClick && <button
            onClick={onMenuClick}
            aria-label="Toggle sidebar"
            className="rounded-full p-2 hover:bg-surface-hover lg:hidden"
          >
            <Menu size={22} />
          </button>}

          <Link to="/" className="flex items-center gap-2">

            <div className="rounded-full bg-accent p-2 text-white">
              <Eye size={23} />
            </div>

            <span className="hidden text-2xl font-bold sm:block">
              Civic<span className="text-accent">Eye</span>
            </span>

          </Link>

        </div>

        {/* Search */}

        {setSearch && <div className="flex w-full min-w-0 max-w-140 items-center gap-3 rounded-full bg-input px-4 py-2.5">

          <Search
            size={20}
            className="shrink-0 text-muted"
          />

          <input
            type="search"
            placeholder="Search CivicEye"
            value={search}
            onChange={(e) => setSearch?.(e.target.value)}
            className="w-full min-w-0 bg-transparent text-sm outline-none"
          />

        </div>}

        {/* Actions */}

        <div className="flex shrink-0 items-center gap-2">

          {/* Create */}

          {user?.role !== "ADMIN" && (
            <button
              onClick={handleCreate}
              disabled={loading}
              aria-label="Create post"
              className="flex items-center gap-2 rounded-full p-2 hover:bg-surface-hover sm:px-4"
            >
              <Plus size={23} />

              <span className="hidden text-sm font-medium sm:block">
                Create
              </span>
            </button>
          )}

          {/* Theme toggle */}

          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-full p-2 hover:bg-surface-hover"
          >
            {theme === "dark" ? (
              <Sun size={22} />
            ) : (
              <Moon size={22} />
            )}
          </button>

          {/* Authentication */}

          {loading ? (
            <div className="h-9 w-9 animate-pulse rounded-full bg-input" />
          ) : !user ? (

            <Link
              to="/login"
              className="flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-white"
            >
              <UserCircle size={20} />

              <span className="hidden text-sm font-semibold sm:block">
                Log in
              </span>
            </Link>

          ) : (

            <div ref={dropdownRef} className="relative">

              {/* Profile button */}

              <button
                onClick={() => setDropdownOpen((prev) => !prev)}
                aria-label="Account menu"
                aria-expanded={dropdownOpen}
                className="flex items-center gap-2 rounded-full p-1.5 hover:bg-surface-hover"
              >

                <UserAvatar userId={user.role === "ADMIN" ? null : user.userId} fullName={user.fullName} clickable={false} />

                <ChevronDown
                  size={16}
                  className={`hidden text-muted transition-transform sm:block ${
                    dropdownOpen ? "rotate-180" : ""
                  }`}
                />

              </button>

              {/* Account dropdown */}

              {dropdownOpen && (
                <div className="absolute top-full right-0 mt-3 w-64 overflow-hidden rounded-2xl border border-border bg-bg shadow-xl">

                  {/* User information */}

                  <div className="border-b border-border p-4">

                    <div className="flex items-center gap-3">

                      <UserAvatar userId={user.role === "ADMIN" ? null : user.userId} fullName={user.fullName} size={44} clickable={false} />

                      <div className="min-w-0">

                        <div className="flex items-center gap-1">

                          <p className="truncate text-sm font-semibold">
                            {user.fullName}
                          </p>

                          {user.role === "REPRESENTATIVE" && (
                            <ShieldCheck
                              size={16}
                              className="shrink-0 text-accent"
                            />
                          )}

                        </div>

                        <p className="truncate text-xs text-muted">
                          @{user.username}
                        </p>

                      </div>

                    </div>

                    <span className="mt-3 inline-block rounded-full bg-accent-soft px-3 py-1 text-[10px] font-semibold text-accent">
                      {user.role}
                    </span>

                  </div>

                  {/* Menu items */}

                  <div className="p-2">

                    {user.role !== "ADMIN" && (
                      <>

                        <Link
                          to={`/profile/${user.userId}`}
                          onClick={() => setDropdownOpen(false)}
                          className={menuItemClass}
                        >
                          <UserRound size={19} />
                          My Profile
                        </Link>

                        <Link
                          to="/profile/edit"
                          onClick={() => setDropdownOpen(false)}
                          className={menuItemClass}
                        >
                          <Pencil size={18} />
                          Edit Profile
                        </Link>

                      </>
                    )}

                    {/* Representative dashboard */}

                    {user.role === "REPRESENTATIVE" && (
                      <Link
                        to="/representative/dashboard"
                        onClick={() => setDropdownOpen(false)}
                        className={menuItemClass}
                      >
                        <LayoutDashboard size={19} />
                        Representative Dashboard
                      </Link>
                    )}

                    {/* Admin panel */}

                    {user.role === "ADMIN" && (
                      <Link
                        to="/admin"
                        onClick={() => setDropdownOpen(false)}
                        className={menuItemClass}
                      >
                        <ShieldCheck size={19} />
                        Admin Panel
                      </Link>
                    )}

                  </div>

                  {/* Logout */}

                  <div className="border-t border-border p-2">

                    <button
                      onClick={handleLogout}
                      className={`${menuItemClass} text-red-500`}
                    >
                      <LogOut size={19} />
                      Log out
                    </button>

                  </div>

                </div>
              )}

            </div>

          )}

        </div>

      </div>

    </header>
  );
}