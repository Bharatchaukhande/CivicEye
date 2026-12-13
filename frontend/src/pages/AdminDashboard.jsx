import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  ShieldCheck,
  UserRound,
  CheckCircle,
  RefreshCw,
  LoaderCircle,
  UserCheck,
  UserX,
  Users,
  Search,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api, { getErrorMessage } from "../api/axios";

export default function AdminDashboard() {
  const { user } = useAuth();

  const [pendingUsers, setPendingUsers] = useState([]);
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const [suspendId, setSuspendId] = useState("");
  const [processingId, setProcessingId] = useState(null);
  const [suspending, setSuspending] = useState(false);

  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch pending registrations

  useEffect(() => {
    let ignore = false;

    setLoading(true);
    setError("");

    api.get("/admin/users/pending")
      .then((res) => {
        if (!ignore) {
          setPendingUsers(res.data);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(
            getErrorMessage(
              err,
              "Unable to load pending registrations."
            )
          );
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  // Approve account

  async function handleApprove(account) {
    if (processingId !== null || suspending) return;

    const confirmed = window.confirm(
      `Approve ${account.fullName}'s account?`
    );

    if (!confirmed) return;

    setProcessingId(account.userId);
    setError("");
    setSuccess("");

    try {
      await api.patch(
        `/admin/users/${account.userId}/approve`
      );

      setPendingUsers((previous) =>
        previous.filter(
          (item) => item.userId !== account.userId
        )
      );

      setSuccess(
        `${account.fullName}'s account has been approved.`
      );

    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to approve account.")
      );
    } finally {
      setProcessingId(null);
    }
  }

  // Suspend active account

  async function handleSuspend(e) {
    e.preventDefault();

    const id = Number(suspendId);

    if (!Number.isSafeInteger(id) || id <= 0) {
      setError("Please enter a valid user ID.");
      return;
    }

    if (id === user.userId) {
      setError("You cannot suspend your own account.");
      return;
    }

    const confirmed = window.confirm(
      `Suspend account with user ID ${id}?`
    );

    if (!confirmed) return;

    setSuspending(true);
    setError("");
    setSuccess("");

    try {
      await api.patch(`/admin/users/${id}/suspend`);

      setSuccess(
        `User #${id} has been suspended successfully.`
      );

      setSuspendId("");

    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to suspend account.")
      );
    } finally {
      setSuspending(false);
    }
  }

  // Filter pending accounts

  const filteredUsers = pendingUsers.filter((account) => {
    const matchesRole =
      activeFilter === "ALL" ||
      account.role === activeFilter;

    const query = search.trim().toLowerCase();

    const matchesSearch = [
      account.fullName,
      account.username,
      account.email,
      account.designation,
      account.politicalParty,
    ].some((value) =>
      String(value || "").toLowerCase().includes(query)
    );

    return matchesRole && matchesSearch;
  });

  const busy = processingId !== null || suspending;

  return (
    <div className="min-h-screen bg-bg px-4 py-6 text-text">

      <main className="mx-auto max-w-5xl">

        {/* Back button */}

        <Link
          to="/"
          className="mb-6 flex items-center gap-2 text-sm text-muted hover:text-text"
        >
          <ArrowLeft size={20} />
          Back to feed
        </Link>

        {/* Heading */}

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>

            <h1 className="flex items-center gap-3 text-2xl font-bold sm:text-3xl">

              <ShieldCheck
                size={30}
                className="text-accent"
              />

              Admin Panel

            </h1>

            <p className="mt-2 text-sm text-muted">
              Manage CivicEye registrations and accounts.
            </p>

          </div>

          <button
            disabled={loading || busy}
            onClick={() =>
              setRefreshKey((previous) => previous + 1)
            }
            className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm hover:bg-input disabled:opacity-50"
          >

            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />

            Refresh

          </button>

        </div>

        {/* Admin information */}

        <section className="mt-6 flex items-center gap-4 rounded-2xl border border-border p-5">

          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">

            <ShieldCheck size={28} />

          </div>

          <div>

            <h2 className="font-semibold">
              {user.fullName}
            </h2>

            <p className="mt-1 text-sm text-muted">
              @{user.username}
            </p>

            <span className="mt-2 inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
              Administrator
            </span>

          </div>

        </section>

        {/* Messages */}

        {success && (
          <div className="mt-5 flex items-center gap-2 rounded-xl bg-green-500/10 p-4 text-sm text-green-500">

            <CheckCircle size={20} />

            {success}

          </div>
        )}

        {error && (
          <p className="mt-5 rounded-xl bg-red-500/10 p-4 text-sm text-red-500">
            {error}
          </p>
        )}

        {/* Pending registrations */}

        <section className="mt-8">

          <h2 className="flex items-center gap-2 text-xl font-semibold">

            <Users size={23} className="text-accent" />

            Pending Registrations

            {!loading && (
              <span className="rounded-full bg-input px-3 py-1 text-xs">
                {pendingUsers.length}
              </span>
            )}

          </h2>

          {/* Search */}

          <div className="mt-4 flex items-center gap-3 rounded-full bg-input px-4 py-3">

            <Search
              size={20}
              className="shrink-0 text-muted"
            />

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search pending users..."
              className="w-full bg-transparent text-sm outline-none"
            />

          </div>

          {/* Filters */}

          <div className="mt-4 flex flex-wrap gap-2">

            {[
              { id: "ALL", label: "All Users" },
              { id: "CITIZEN", label: "Citizens" },
              {
                id: "REPRESENTATIVE",
                label: "Representatives",
              },
            ].map((filter) => (
              <button
                key={filter.id}
                onClick={() => setActiveFilter(filter.id)}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${
                  activeFilter === filter.id
                    ? "bg-accent text-white"
                    : "bg-input text-muted hover:text-text"
                }`}
              >
                {filter.label}
              </button>
            ))}

          </div>

          {/* Pending user cards */}

          {loading ? (

            <div className="flex justify-center py-12">

              <LoaderCircle
                size={30}
                className="animate-spin text-accent"
              />

            </div>

          ) : filteredUsers.length === 0 ? (

            <div className="mt-5 rounded-2xl border border-border p-10 text-center">

              <UserCheck
                size={40}
                className="mx-auto text-muted"
              />

              <h3 className="mt-3 font-semibold">
                No matching pending registrations
              </h3>

              <p className="mt-2 text-sm text-muted">
                New pending accounts will appear here after refresh.
              </p>

            </div>

          ) : (

            <div className="mt-5 space-y-4">

              {filteredUsers.map((account) => (
                <article
                  key={account.userId}
                  className="rounded-2xl border border-border p-5"
                >

                  <div className="flex items-start gap-3">

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-input">

                      {account.role === "REPRESENTATIVE" ? (
                        <ShieldCheck
                          size={24}
                          className="text-accent"
                        />
                      ) : (
                        <UserRound size={24} />
                      )}

                    </div>

                    <div className="min-w-0 flex-1">

                      <h3 className="font-semibold">
                        {account.fullName}
                      </h3>

                      <p className="mt-1 text-xs text-muted">
                        @{account.username}
                      </p>

                      <p className="mt-1 break-all text-sm text-muted">
                        {account.email}
                      </p>

                    </div>

                    <span className="rounded-full bg-yellow-500/10 px-3 py-1 text-xs font-semibold text-yellow-500">
                      Pending
                    </span>

                  </div>

                  {/* Account information */}

                  <div className="mt-4 flex flex-wrap gap-2 text-xs">

                    <span className="rounded-full bg-input px-3 py-1">
                      User ID: {account.userId}
                    </span>

                    <span className="rounded-full bg-accent-soft px-3 py-1 text-accent">
                      {account.role}
                    </span>

                  </div>

                  {/* Representative details */}

                  {account.role === "REPRESENTATIVE" && (
                    <div className="mt-4 space-y-3 rounded-xl bg-input p-4 text-sm">

                      <h4 className="font-semibold">
                        Representative Details
                      </h4>

                      <p>
                        <span className="text-muted">
                          Designation:{" "}
                        </span>

                        {account.designation || "Not provided"}
                      </p>

                      <p>
                        <span className="text-muted">
                          Political party:{" "}
                        </span>

                        {account.politicalParty || "Not provided"}
                      </p>

                      <p>
                        <span className="text-muted">
                          Assigned area IDs:{" "}
                        </span>

                        {account.areaIds?.length
                          ? account.areaIds.join(", ")
                          : "Not provided"}
                      </p>

                      {/^https?:\/\//i.test(
                        account.officialProfileUrl || ""
                      ) && (
                        <a
                          href={account.officialProfileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-block text-accent hover:underline"
                        >
                          View Official Profile
                        </a>
                      )}

                    </div>
                  )}

                  {/* Approval button */}

                  <div className="mt-4 flex justify-end border-t border-border pt-4">

                    <button
                      disabled={busy}
                      onClick={() => handleApprove(account)}
                      className="flex items-center gap-2 rounded-full bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                    >

                      {processingId === account.userId ? (
                        <LoaderCircle
                          size={18}
                          className="animate-spin"
                        />
                      ) : (
                        <UserCheck size={18} />
                      )}

                      {processingId === account.userId
                        ? "Approving..."
                        : "Approve Account"}

                    </button>

                  </div>

                </article>
              ))}

            </div>

          )}

        </section>

        {/* Suspend account */}

        <section className="mt-8 rounded-2xl border border-border p-5">

          <h2 className="flex items-center gap-2 text-lg font-semibold">

            <UserX size={22} className="text-red-500" />

            Suspend Account

          </h2>

          <p className="mt-2 text-sm text-muted">
            Suspend an active account using its user ID.
            Verify the account before taking this action.
          </p>

          <form
            onSubmit={handleSuspend}
            className="mt-4 flex flex-col gap-3 sm:flex-row"
          >

            <input
              type="number"
              min="1"
              step="1"
              required
              value={suspendId}
              onChange={(e) => setSuspendId(e.target.value)}
              placeholder="Enter user ID"
              className="min-w-0 flex-1 rounded-xl border border-border bg-input px-4 py-3 text-sm outline-none focus:border-accent"
            />

            <button
              type="submit"
              disabled={busy || !suspendId}
              className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
            >

              {suspending ? (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <UserX size={18} />
              )}

              {suspending
                ? "Suspending..."
                : "Suspend Account"}

            </button>

          </form>

        </section>

      </main>

    </div>
  );
}