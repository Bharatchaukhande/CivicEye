import {
  Eye,
  MapPin,
  Megaphone,
  CircleCheck,
  Users,
  UserRound,
  ShieldCheck,
  LayoutDashboard,
  ArrowUpRight,
  LogIn,
  UserPlus,
  PlusCircle,
} from "lucide-react";

import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function RightSidebar() {
  const { user, loading } = useAuth();

  const actionClass =
    "flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm transition hover:bg-surface-hover";

  return (
    <aside className="hidden xl:block text-text">

      <div className="sticky top-19 space-y-4">

        {/* Quick Actions */}

        {!loading && (
          <section className="rounded-xl border border-border bg-panel p-5">

            <h2 className="text-sm font-semibold">
              {user ? "Quick Actions" : "Join CivicEye"}
            </h2>

            {/* Guest */}

            {!user && (
              <>

                <p className="mt-3 text-sm leading-6 text-muted">
                  Join your community, report civic issues
                  and participate in local discussions.
                </p>

                <div className="mt-4 space-y-2">

                  <Link
                    to="/signup"
                    className="flex items-center justify-center gap-2 rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    <UserPlus size={18} />
                    Create Account
                  </Link>

                  <Link
                    to="/login"
                    className="flex items-center justify-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm font-semibold hover:bg-surface-hover"
                  >
                    <LogIn size={18} />
                    Log in
                  </Link>

                </div>

              </>
            )}

            {/* Logged-in user */}

            {user && (
              <>

                <div className="mt-4 flex items-center gap-3">

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-soft font-bold text-accent">
                    {user.fullName?.charAt(0).toUpperCase() || "U"}
                  </div>

                  <div className="min-w-0">

                    <p className="truncate text-sm font-semibold">
                      {user.fullName}
                    </p>

                    <p className="truncate text-xs text-muted">
                      @{user.username}
                    </p>

                    <p className="mt-1 text-[10px] font-semibold text-accent">
                      {user.role}
                    </p>

                  </div>

                </div>

                <hr className="my-4 border-border" />

                <div className="space-y-1">

                  {/* Citizen actions */}

                  {user.role === "CITIZEN" && (
                    <Link
                      to="/create"
                      className={actionClass}
                    >
                      <Megaphone
                        size={19}
                        className="text-accent"
                      />

                      Report an Issue

                      <ArrowUpRight
                        size={15}
                        className="ml-auto text-muted"
                      />
                    </Link>
                  )}

                  {/* Representative actions */}

                  {user.role === "REPRESENTATIVE" && (
                    <>

                      <Link
                        to="/representative/dashboard"
                        className={actionClass}
                      >
                        <LayoutDashboard
                          size={19}
                          className="text-accent"
                        />

                        My Dashboard

                        <ArrowUpRight
                          size={15}
                          className="ml-auto text-muted"
                        />
                      </Link>

                      <Link
                        to="/create"
                        className={actionClass}
                      >
                        <PlusCircle size={19} />

                        Create Post

                        <ArrowUpRight
                          size={15}
                          className="ml-auto text-muted"
                        />
                      </Link>

                    </>
                  )}

                  {/* Admin actions */}

                  {user.role === "ADMIN" && (
                    <Link
                      to="/admin"
                      className={actionClass}
                    >
                      <ShieldCheck
                        size={19}
                        className="text-accent"
                      />

                      Manage Accounts

                      <ArrowUpRight
                        size={15}
                        className="ml-auto text-muted"
                      />
                    </Link>
                  )}

                  {/* Profile */}

                  {user.role !== "ADMIN" && (
                    <Link
                      to={`/profile/${user.userId}`}
                      className={actionClass}
                    >
                      <UserRound size={19} />

                      My Profile

                      <ArrowUpRight
                        size={15}
                        className="ml-auto text-muted"
                      />
                    </Link>
                  )}

                </div>

              </>
            )}

          </section>
        )}

        {/* About CivicEye */}

        <section className="rounded-xl border border-border bg-panel p-5">

          <div className="flex items-center gap-2">

            <Eye
              size={24}
              className="text-accent"
            />

            <h2 className="text-lg font-bold">
              About CivicEye
            </h2>

          </div>

          <p className="mt-3 text-sm leading-6 text-muted">
            A community-driven platform connecting
            citizens with public representatives
            to address local civic issues.
          </p>

          <hr className="my-4 border-border" />

          <div className="space-y-4 text-sm">

            <div className="flex items-center gap-3">
              <Megaphone size={19} />
              Report civic issues
            </div>

            <div className="flex items-center gap-3">
              <MapPin size={19} />
              Discover local complaints
            </div>

            <div className="flex items-center gap-3">
              <Users size={19} />
              Connect with representatives
            </div>

            <div className="flex items-center gap-3">
              <CircleCheck size={19} />
              Track complaint resolution
            </div>

          </div>

        </section>

        {/* Community Guidelines */}

        <section className="rounded-xl border border-border bg-panel p-5">

          <h2 className="text-sm font-semibold">
            Community Guidelines
          </h2>

          <div className="mt-4 space-y-3 text-xs leading-5 text-muted">

            <p>1. Report genuine civic issues.</p>

            <p>2. Respect other community members.</p>

            <p>3. Provide accurate information and evidence.</p>

            <p>4. Avoid spam and misinformation.</p>

            <p>5. Do not publish private personal information.</p>

          </div>

        </section>

        {/* Footer */}

        <p className="px-3 pb-5 text-xs leading-5 text-muted">
          CivicEye © 2026
          <br />
          Community Accountability Platform
        </p>

      </div>

    </aside>
  );
}