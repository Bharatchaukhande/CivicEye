import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  UserRound,
  ShieldCheck,
  MapPin,
  CalendarDays,
  Pencil,
  LoaderCircle,
  BriefcaseBusiness,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import api, {
  getImageUrl,
  getErrorMessage,
} from "../api/axios";

export default function Profile() {
  const { userId } = useParams();
  const { user } = useAuth();

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [activeTab, setActiveTab] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(true);
  const [error, setError] = useState("");
  const [postsError, setPostsError] = useState("");

  const isOwner = user?.userId === Number(userId);

  useEffect(() => {
    let ignore = false;

    setLoading(true);
    setError("");
    setProfile(null);
    setActiveTab("ALL");

    api.get(`/profiles/${userId}`)
      .then((res) => {
        if (!ignore) setProfile(res.data);
      })
      .catch((err) => {
        if (!ignore) {
          setError(getErrorMessage(err, "Profile not found."));
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [userId]);

  useEffect(() => {
    let ignore = false;

    setPostsLoading(true);
    setPostsError("");
    setPosts([]);

    const endpoint =
      activeTab === "TAGGED"
        ? `/profiles/${userId}/tagged-complaints`
        : `/profiles/${userId}/posts`;

    const params =
      activeTab === "COMPLAINT" || activeTab === "REGULAR"
        ? { postType: activeTab }
        : {};

    api.get(endpoint, { params })
      .then((res) => {
        if (!ignore) setPosts(res.data);
      })
      .catch((err) => {
        if (!ignore) {
          setPostsError(
            getErrorMessage(err, "Unable to load posts.")
          );
        }
      })
      .finally(() => {
        if (!ignore) setPostsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [userId, activeTab]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <LoaderCircle
          size={32}
          className="animate-spin text-accent"
        />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-bg p-10 text-center text-text">
        <p className="text-red-500">
          {error || "Profile not found."}
        </p>

        <Link to="/" className="mt-4 inline-block text-accent">
          Back to feed
        </Link>
      </div>
    );
  }

  const isRepresentative =
    profile.role === "REPRESENTATIVE";

  const tabs = [
    { id: "ALL", label: "All Posts" },
    { id: "COMPLAINT", label: "Complaints" },
    { id: "REGULAR", label: "Regular Posts" },
  ];

  if (isRepresentative) {
    tabs.push({
      id: "TAGGED",
      label: "Tagged Complaints",
    });
  }

  return (
    <div className="min-h-screen bg-bg px-4 py-6 text-text">

      <main className="mx-auto max-w-200">

        <Link
          to="/"
          className="mb-5 flex items-center gap-2 text-sm text-muted hover:text-text"
        >
          <ArrowLeft size={20} />
          Back to feed
        </Link>

        {/* Profile header */}

        <section className="overflow-hidden rounded-2xl border border-border">

          <div className="h-32 bg-linear-to-r from-blue-700 to-indigo-900 sm:h-44" />

          <div className="px-5 pb-6">

            <div className="flex items-end justify-between gap-3">

              <div className="-mt-12 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-bg bg-input">

                {profile.profileImageUrl ? (
                  <img
                    src={getImageUrl(profile.profileImageUrl)}
                    alt={profile.fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound size={45} />
                )}

              </div>

              {isOwner && (
                <Link
                  to="/profile/edit"
                  className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold hover:bg-input"
                >
                  <Pencil size={16} />
                  Edit Profile
                </Link>
              )}

            </div>

            <div className="mt-4 flex items-center gap-2">

              <h1 className="text-2xl font-bold">
                {profile.fullName}
              </h1>

              {isRepresentative && (
                <ShieldCheck
                  size={24}
                  className="text-accent"
                />
              )}

            </div>

            <p className="mt-1 text-sm text-muted">
              @{profile.username}
            </p>

            <span className="mt-3 inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
              {isRepresentative
                ? "Representative"
                : "Citizen"}
            </span>

            {profile.bio && (
              <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed">
                {profile.bio}
              </p>
            )}

            {/* Representative information */}

            {isRepresentative && (
              <div className="mt-5 space-y-3 rounded-xl bg-input p-4">

                <div className="flex items-center gap-2 text-sm">
                  <BriefcaseBusiness
                    size={18}
                    className="text-muted"
                  />

                  {profile.designation}
                </div>

                {profile.politicalParty && (
                  <p className="text-sm text-muted">
                    Political party: {profile.politicalParty}
                  </p>
                )}

                <p className="text-xs font-semibold text-muted">
                  Assigned Areas
                </p>

                <div className="flex flex-wrap gap-2">

                  {profile.assignedAreas?.map((area) => (
                    <span
                      key={area.id}
                      className="rounded-full border border-border px-3 py-1 text-xs"
                    >
                      {area.name}
                    </span>
                  ))}

                </div>

                {/^https?:\/\//i.test(
                  profile.officialProfileUrl || ""
                ) && (
                  <a
                    href={profile.officialProfileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block text-sm text-accent"
                  >
                    Official Profile
                  </a>
                )}

              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-4 text-sm text-muted">

              {profile.areaName && (
                <span className="flex items-center gap-1">
                  <MapPin size={17} />
                  {profile.areaName}
                </span>
              )}

              <span className="flex items-center gap-1">
                <CalendarDays size={17} />

                Joined{" "}
                {new Date(profile.joinedAt).toLocaleDateString(
                  "en-IN",
                  {
                    month: "long",
                    year: "numeric",
                  }
                )}
              </span>

            </div>

          </div>

        </section>

        {/* Profile tabs */}

        <div className="mt-5 flex gap-2 overflow-x-auto border-b border-border">

          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 border-b-2 px-4 py-3 text-sm font-semibold ${
                activeTab === tab.id
                  ? "border-accent text-accent"
                  : "border-transparent text-muted hover:text-text"
              }`}
            >
              {tab.label}
            </button>
          ))}

        </div>

        {/* Profile posts */}

        {postsLoading ? (
          <div className="flex justify-center py-12">
            <LoaderCircle
              size={25}
              className="animate-spin text-accent"
            />
          </div>
        ) : postsError ? (
          <p className="py-8 text-center text-sm text-red-500">
            {postsError}
          </p>
        ) : posts.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted">
            No posts found.
          </p>
        ) : (
          <div className="mt-3">

            {posts.map((post) => (
              <Link
                key={post.postId}
                to={`/posts/${post.postId}`}
                className="block rounded-xl border-b border-border p-4 transition hover:bg-surface-hover"
              >

                <div className="flex flex-wrap items-center gap-2 text-xs text-muted">

                  <span>{post.authorName}</span>

                  <span>·</span>

                  <span>{post.areaName}</span>

                  {post.complaintStatus && (
                    <span className="rounded-full bg-accent-soft px-3 py-1 text-accent">
                      {post.complaintStatus.replaceAll("_", " ")}
                    </span>
                  )}

                </div>

                <h2 className="mt-2 text-lg font-semibold">
                  {post.title}
                </h2>

                <p className="mt-2 line-clamp-3 text-sm leading-relaxed">
                  {post.description}
                </p>

                {post.imageUrls?.length > 0 && (
                  <img
                    src={getImageUrl(post.imageUrls[0])}
                    alt="Post attachment"
                    loading="lazy"
                    className="mt-3 max-h-80 w-full rounded-xl border border-border object-contain"
                  />
                )}

              </Link>
            ))}

          </div>
        )}

      </main>

    </div>
  );
}