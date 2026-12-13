import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  ArrowUpRight,
  ShieldCheck,
  MapPin,
  Search,
  RefreshCw,
  LoaderCircle,
  ClipboardList,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import api, {
  getImageUrl,
  getErrorMessage,
} from "../api/axios";

const statusStyles = {
  REPORTED: "bg-red-500/10 text-red-500",
  ACKNOWLEDGED: "bg-blue-500/10 text-blue-500",
  IN_PROGRESS: "bg-yellow-500/10 text-yellow-500",
  RESOLUTION_SUBMITTED: "bg-purple-500/10 text-purple-500",
  RESOLVED: "bg-green-500/10 text-green-500",
  DISPUTED: "bg-orange-500/10 text-orange-500",
};

const filters = [
  { id: "ALL", label: "All Complaints" },
  { id: "REPORTED", label: "Reported" },
  { id: "ACKNOWLEDGED", label: "Acknowledged" },
  { id: "IN_PROGRESS", label: "In Progress" },
  { id: "RESOLUTION_SUBMITTED", label: "Awaiting Verification" },
  { id: "RESOLVED", label: "Resolved" },
  { id: "DISPUTED", label: "Disputed" },
];

export default function RepresentativeDashboard() {
  const { user } = useAuth();

  const [profile, setProfile] = useState(null);
  const [complaints, setComplaints] = useState([]);

  const [activeFilter, setActiveFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch representative profile and tagged complaints

  useEffect(() => {
    let ignore = false;

    async function loadDashboard() {
      setLoading(true);
      setError("");

      try {
        const [profileResponse, complaintsResponse] =
          await Promise.all([
            api.get(`/profiles/${user.userId}`),

            api.get(
              `/profiles/${user.userId}/tagged-complaints`
            ),
          ]);

        if (!ignore) {
          setProfile(profileResponse.data);
          setComplaints(complaintsResponse.data);
        }

      } catch (err) {
        if (!ignore) {
          setError(
            getErrorMessage(
              err,
              "Unable to load dashboard."
            )
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      ignore = true;
    };
  }, [user.userId, refreshKey]);

  // Filter complaints

  const filteredComplaints = complaints.filter((post) => {
    const matchesStatus =
      activeFilter === "ALL" ||
      post.complaintStatus === activeFilter;

    const query = search.trim().toLowerCase();

    const matchesSearch = [
      post.title,
      post.description,
      post.authorName,
      post.areaName,
    ].some((value) =>
      String(value || "").toLowerCase().includes(query)
    );

    return matchesStatus && matchesSearch;
  });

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

        {/* Dashboard heading */}

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>

            <h1 className="flex items-center gap-3 text-2xl font-bold sm:text-3xl">

              <ShieldCheck
                size={30}
                className="text-accent"
              />

              Representative Dashboard

            </h1>

            <p className="mt-2 text-sm text-muted">
              Manage complaints tagged to you.
            </p>

          </div>

          <button
            onClick={() => setRefreshKey((prev) => prev + 1)}
            disabled={loading}
            className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm hover:bg-input disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />

            Refresh
          </button>

        </div>

        {/* Representative information */}

        {profile && (
          <section className="mt-6 rounded-2xl border border-border p-5">

            <div className="flex flex-wrap items-center gap-4">

              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-soft text-2xl font-bold text-accent">

                {profile.profileImageUrl ? (
                  <img
                    src={getImageUrl(profile.profileImageUrl)}
                    alt={profile.fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  profile.fullName?.charAt(0)
                )}

              </div>

              <div className="flex-1">

                <h2 className="flex items-center gap-2 text-lg font-semibold">

                  {profile.fullName}

                  <ShieldCheck
                    size={19}
                    className="text-accent"
                  />

                </h2>

                <p className="mt-1 text-sm text-muted">
                  {profile.designation}

                  {profile.politicalParty &&
                    ` · ${profile.politicalParty}`}
                </p>

              </div>

              <Link
                to={`/profile/${user.userId}`}
                className="rounded-full bg-input px-4 py-2 text-sm font-semibold hover:bg-surface-hover"
              >
                View Profile
              </Link>

            </div>

            <div className="mt-4 border-t border-border pt-4">

              <p className="mb-2 text-xs font-semibold text-muted">
                ASSIGNED AREAS
              </p>

              <div className="flex flex-wrap gap-2">

                {profile.assignedAreas?.map((area) => (
                  <span
                    key={area.id}
                    className="flex items-center gap-1 rounded-full bg-input px-3 py-1.5 text-xs"
                  >
                    <MapPin size={14} />

                    {area.name}
                  </span>
                ))}

              </div>

            </div>

          </section>
        )}

        {/* Tagged complaints heading */}

        <div className="mt-8 flex items-center gap-2">

          <ClipboardList
            size={23}
            className="text-accent"
          />

          <h2 className="text-xl font-semibold">
            Tagged Complaints
          </h2>

        </div>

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
            placeholder="Search tagged complaints..."
            className="w-full bg-transparent text-sm outline-none"
          />

        </div>

        {/* Status filters */}

        <div className="mt-4 flex gap-2 overflow-x-auto pb-3">

          {filters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => setActiveFilter(filter.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                activeFilter === filter.id
                  ? "bg-accent text-white"
                  : "bg-input text-muted hover:text-text"
              }`}
            >
              {filter.label}
            </button>
          ))}

        </div>

        {/* Loading and errors */}

        {loading ? (

          <div className="flex justify-center py-16">

            <LoaderCircle
              size={30}
              className="animate-spin text-accent"
            />

          </div>

        ) : error ? (

          <div className="mt-5 rounded-xl border border-red-500/30 p-5 text-center">

            <p className="text-sm text-red-500">
              {error}
            </p>

            <button
              onClick={() => setRefreshKey((prev) => prev + 1)}
              className="mt-3 text-sm font-semibold text-accent"
            >
              Try Again
            </button>

          </div>

        ) : filteredComplaints.length === 0 ? (

          <div className="flex flex-col items-center rounded-2xl border border-border py-16">

            <ClipboardList
              size={42}
              className="text-muted"
            />

            <h3 className="mt-4 font-semibold">
              No complaints found
            </h3>

            <p className="mt-2 text-center text-sm text-muted">
              Complaints matching your filters will appear here.
            </p>

          </div>

        ) : (

          <div className="mt-3 space-y-3">

            {filteredComplaints.map((post) => (
              <Link
                key={post.postId}
                to={`/posts/${post.postId}`}
                className="block rounded-2xl border border-border p-5 transition hover:bg-surface-hover"
              >

                {/* Complaint status */}

                <div className="flex flex-wrap items-center justify-between gap-2">

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      statusStyles[post.complaintStatus] ||
                      "bg-input text-muted"
                    }`}
                  >
                    {post.complaintStatus?.replaceAll("_", " ")}
                  </span>

                  <span className="text-xs text-muted">

                    {new Date(
                      post.createdAt
                    ).toLocaleDateString("en-IN")}

                  </span>

                </div>

                {/* Complaint content */}

                <div className="mt-4 flex items-start gap-4">

                  <div className="min-w-0 flex-1">

                    <h3 className="text-lg font-semibold">
                      {post.title}
                    </h3>

                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
                      {post.description}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted">

                      <span>
                        Reported by {post.authorName}
                      </span>

                      <span className="flex items-center gap-1">
                        <MapPin size={14} />

                        {post.areaName}
                      </span>

                    </div>

                  </div>

                  {post.imageUrls?.length > 0 && (
                    <img
                      src={getImageUrl(post.imageUrls[0])}
                      alt="Complaint attachment"
                      loading="lazy"
                      className="h-24 w-24 shrink-0 rounded-xl border border-border object-cover sm:h-32 sm:w-32"
                    />
                  )}

                </div>

                {/* Open complaint */}

                <div className="mt-4 flex justify-end border-t border-border pt-3">

                  <span className="flex items-center gap-1 text-sm font-semibold text-accent">

                    {post.complaintStatus === "RESOLVED"
                      ? "View Complaint"
                      : post.complaintStatus === "RESOLUTION_SUBMITTED"
                        ? "View Resolution"
                        : "Manage Complaint"}

                    <ArrowUpRight size={17} />

                  </span>

                </div>

              </Link>
            ))}

          </div>

        )}

      </main>

    </div>
  );
}