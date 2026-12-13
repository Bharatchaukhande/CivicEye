import PostOwnerMenu from "../components/PostOwnerMenu/PostOwnerMenu";
import IssueMap from "../components/Map/IssueMap";
import UserAvatar from "../components/UserAvatar/UserAvatar";
import UserName from "../components/UserName/UserName";
import { useEffect, useState } from "react";

import {
  ArrowLeft,
  ArrowBigUp,
  ArrowBigDown,
  MapPin,
  ShieldCheck,
  LoaderCircle,
} from "lucide-react";

import {
  Link,
  useParams,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import CommentSection from "../components/CommentSection/CommentSection";

import ComplaintTimeline from "../components/ComplaintTimeline/ComplaintTimeline";

import ComplaintActions from "../components/ComplaintActions/ComplaintActions";

import api, {
  getImageUrl,
  getErrorMessage,
} from "../api/axios";

const statusColors = {
  REPORTED: "bg-red-500/10 text-red-500",
  ACKNOWLEDGED: "bg-blue-500/10 text-blue-500",
  IN_PROGRESS: "bg-yellow-500/10 text-yellow-500",
  RESOLUTION_SUBMITTED: "bg-purple-500/10 text-purple-500",
  RESOLVED: "bg-green-500/10 text-green-500",
  DISPUTED: "bg-orange-500/10 text-orange-500",
};

export default function PostDetails() {
  const { postId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [votes, setVotes] = useState(null);
  const [representatives, setRepresentatives] = useState([]);

  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);

  const [error, setError] = useState("");
  const [voteError, setVoteError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function loadPost() {
      setLoading(true);
      setError("");
      setVotes(null);
      setRepresentatives([]);

      try {
        const response = await api.get(`/posts/${postId}`);

        if (ignore) return;

        setPost(response.data);

        const voteResponse = await api.get(
          `/posts/${postId}/votes`
        ).catch(() => null);

        if (!ignore && voteResponse) {
          setVotes(voteResponse.data);
        }

        const ids =
          response.data.taggedRepresentativeIds || [];

        const profiles = await Promise.all(
          ids.map((id) =>
            api.get(`/profiles/${id}`)
              .then((res) => res.data)
              .catch(() => null)
          )
        );

        if (!ignore) {
          setRepresentatives(profiles.filter(Boolean));
        }

      } catch (err) {
        if (!ignore) {
          setError(
            getErrorMessage(err, "Unable to load post.")
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadPost();

    return () => {
      ignore = true;
    };
  }, [postId, user?.userId]);

  // Refresh complaint after representative or citizen action

  async function refreshComplaint() {
    const response = await api.get(`/posts/${postId}`);

    setPost(response.data);

    setRefreshKey((previous) => previous + 1);
  }

  async function handleVote(voteType) {
    if (!user) {
      navigate("/login");
      return;
    }

    if (voting || user.role === "ADMIN") return;

    setVoting(true);
    setVoteError("");

    try {
      const response = await api.post(
        `/posts/${postId}/votes`,
        { voteType }
      );

      setVotes(response.data);

    } catch (err) {
      setVoteError(
        getErrorMessage(err, "Unable to submit vote.")
      );
    } finally {
      setVoting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg text-text">

        <LoaderCircle
          size={32}
          className="animate-spin text-accent"
        />

      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-bg p-10 text-center text-text">

        <p className="text-red-500">
          {error || "Post not found."}
        </p>

        <Link to="/" className="mt-4 inline-block text-accent">
          Back to feed
        </Link>

      </div>
    );
  }

  const isComplaint = post.postType === "COMPLAINT";

  return (
    <div className="min-h-screen bg-bg px-4 py-8 text-text">

      <main className="mx-auto max-w-200">

        <Link
          to="/"
          className="mb-6 flex items-center gap-2 text-sm text-muted hover:text-text"
        >
          <ArrowLeft size={20} />
          Back to feed
        </Link>

        {/* Author */}

        <div className="flex items-center gap-3">

          <UserAvatar userId={post.authorId} fullName={post.authorName} size={44} clickable={post.authorRole !== "ADMIN"} />

          <div>

            <div className="flex items-center gap-2">

              <UserName userId={post.authorId} fullName={post.authorName} role={post.authorRole} />

            </div>

            <p className="text-xs text-muted">
              <Link to={`/profile/${post.authorId}`} className="hover:underline">@{post.username}</Link> ·{" "}
              {new Date(post.createdAt).toLocaleString()}
            </p>

          </div>

        </div>

        {/* Location and status */}

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">

          <span className="flex items-center gap-1 text-muted">
            <MapPin size={15} />
            {post.areaName}
          </span>

          {post.categoryName && (
            <span className="rounded-full bg-input px-3 py-1">
              {post.categoryName}
            </span>
          )}

          {post.complaintStatus && (
            <span
              className={`rounded-full px-3 py-1 font-semibold ${
                statusColors[post.complaintStatus] ||
                "bg-input"
              }`}
            >
              {post.complaintStatus.replaceAll("_", " ")}
            </span>
          )}

          {post.severity && (
            <span className="rounded-full bg-input px-3 py-1">
              {post.severity} priority
            </span>
          )}

        </div>

        <PostOwnerMenu post={post} onEdited={setPost} onDeleted={() => navigate("/", { replace: true })} />

        {/* Post content */}

        <h1 className="mt-5 text-2xl font-bold sm:text-3xl">
          {post.title}
        </h1>

        <p className="mt-4 whitespace-pre-wrap wrap-break-word leading-relaxed">
          {post.description}
        </p>

        {/* Images */}

        {post.imageUrls?.length > 0 && (
          <div className="mt-5 space-y-3">

            {post.imageUrls.map((url, index) => (
              <a
                key={index}
                href={getImageUrl(url)}
                target="_blank"
                rel="noreferrer"
                className="block"
              >
                <img
                  src={getImageUrl(url)}
                  alt={`Post attachment ${index + 1}`}
                  className="max-h-125 w-full rounded-2xl border border-border bg-input object-contain"
                />
              </a>
            ))}

          </div>
        )}

        {/* Issue location */}

        {isComplaint && (
          post.locationAddress ||
          (post.latitude != null && post.longitude != null)
        ) && (
          <div className="mt-5 rounded-xl border border-border p-4">

            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <MapPin size={18} />
              Issue location
            </h2>

            {post.locationAddress && (
              <p className="mt-2 text-sm text-muted">
                {post.locationAddress}
              </p>
            )}

            {post.latitude != null && post.longitude != null && (
              <IssueMap point={{latitude:post.latitude,longitude:post.longitude}} height={260}/>
            )}

          </div>
        )}

        {/* Tagged representatives */}

        {representatives.length > 0 && (
          <div className="mt-5">

            <h2 className="mb-2 text-sm font-semibold">
              Tagged representatives
            </h2>

            <div className="flex flex-wrap gap-2">

              {representatives.map((rep) => (
                <Link
                  to={`/profile/${rep.userId}`}
                  key={rep.userId}
                  className="flex items-center gap-2 rounded-full border border-border px-3 py-2 text-xs"
                >
                  <ShieldCheck
                    size={16}
                    className="text-accent"
                  />

                  {rep.fullName} · {rep.designation}

                </Link>
              ))}

            </div>

          </div>
        )}

        {/* Voting */}

        <div className="mt-5 flex flex-wrap items-center gap-3">

          <div className="flex items-center rounded-full bg-input">

            <button
              disabled={voting || user?.role === "ADMIN"}
              onClick={() => handleVote("UPVOTE")}
              aria-pressed={votes?.userVote === "UPVOTE"}
              className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold hover:bg-surface-hover ${
                votes?.userVote === "UPVOTE"
                  ? "text-accent"
                  : ""
              }`}
            >
              <ArrowBigUp
                size={23}
                fill={
                  votes?.userVote === "UPVOTE"
                    ? "currentColor"
                    : "none"
                }
              />

              Support {votes?.upvotes ?? "—"}

            </button>

            <div className="h-5 w-px bg-border" />

            <button
              aria-label="Downvote"
              aria-pressed={votes?.userVote === "DOWNVOTE"}
              disabled={voting || user?.role === "ADMIN"}
              onClick={() => handleVote("DOWNVOTE")}
              className={`flex items-center gap-1 rounded-full px-3 py-2.5 hover:bg-surface-hover ${
                votes?.userVote === "DOWNVOTE"
                  ? "text-red-500"
                  : ""
              }`}
            >
              <ArrowBigDown
                size={23}
                fill={
                  votes?.userVote === "DOWNVOTE"
                    ? "currentColor"
                    : "none"
                }
              />

              {votes?.downvotes ?? "—"}

            </button>

          </div>

        </div>

        {voteError && (
          <p className="mt-2 text-sm text-red-500">
            {voteError}
          </p>
        )}

        {/* Complaint resolution */}

        {isComplaint && (
          <>
            <ComplaintActions
              key={`actions-${postId}-${user?.userId}`}
              post={post}
              onUpdated={refreshComplaint}
            />

            <ComplaintTimeline
              key={`timeline-${postId}`}
              postId={postId}
              createdAt={post.createdAt}
              refreshKey={refreshKey}
            />
          </>
        )}

        {/* Comments */}

        <CommentSection
          key={`comments-${postId}`}
          postId={postId}
        />

      </main>

    </div>
  );
}