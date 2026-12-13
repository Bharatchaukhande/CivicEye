import PostOwnerMenu from "../PostOwnerMenu/PostOwnerMenu";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  ArrowBigUp,
  ArrowBigDown,
  MessageCircle,
  MapPin,
  Share2,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import UserAvatar from "../UserAvatar/UserAvatar";
import UserName from "../UserName/UserName";

import api, {
  getImageUrl,
  getErrorMessage,
} from "../../api/axios";

const statusStyles = {
  REPORTED: "bg-red-500/10 text-red-500",

  ACKNOWLEDGED: "bg-blue-500/10 text-blue-500",

  IN_PROGRESS: "bg-yellow-500/10 text-yellow-500",

  RESOLUTION_SUBMITTED: "bg-purple-500/10 text-purple-500",

  RESOLVED: "bg-green-500/10 text-green-500",

  DISPUTED: "bg-orange-500/10 text-orange-500",
};

function formatTime(date) {
  const minutes = Math.max(
    0,
    Math.floor(
      (Date.now() - new Date(date).getTime()) / 60000
    )
  );

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours}h ago`;

  return `${Math.floor(hours / 24)}d ago`;
}

export default function ComplaintCard({ post }) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [votes, setVotes] = useState(null);
  const [commentCount, setCommentCount] = useState(null);
  const [shareMessage, setShareMessage] = useState("");
  const [voting, setVoting] = useState(false);
  const [error, setError] = useState("");

  const postPath = `/posts/${post.postId}`;
  const profilePath = `/profile/${post.authorId}`;

  // Fetch votes and comment count

  useEffect(() => {
    let ignore = false;

    api.get(`/posts/${post.postId}/votes`)
      .then((res) => {
        if (!ignore) setVotes(res.data);
      })
      .catch(() => {
        if (!ignore) setVotes(null);
      });

    api.get(`/posts/${post.postId}/comments/count`)
      .then((res) => {
        if (!ignore) {
          setCommentCount(res.data.commentCount);
        }
      })
      .catch(() => {
        if (!ignore) setCommentCount(null);
      });

    return () => {
      ignore = true;
    };
  }, [post.postId, user?.userId]);

  // Card navigation

  function handleCardClick(e) {
    if (e.target.closest("a, button, input, textarea")) {
      return;
    }

    navigate(postPath);
  }

  // Support and downvote

  async function handleVote(voteType) {
    if (!user) {
      navigate("/login");
      return;
    }

    if (voting || user.role === "ADMIN") return;

    setVoting(true);
    setError("");

    try {
      const response = await api.post(
        `/posts/${post.postId}/votes`,
        { voteType }
      );

      setVotes(response.data);
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to submit vote.")
      );
    } finally {
      setVoting(false);
    }
  }

  // Share post link

  async function handleShare() {
    try {
      const url = `${window.location.origin}${postPath}`;

      await navigator.clipboard.writeText(url);

      setShareMessage("Copied!");
    } catch {
      setShareMessage("Unable to copy");
    }
  }

  return (
    <article
      onClick={handleCardClick}
      className="cursor-pointer rounded-xl border-b border-border p-4 transition hover:bg-surface-hover"
    >

      {/* Author */}

      <div className="flex items-center justify-between gap-2">

        <div className="flex min-w-0 items-center gap-2">

          <UserAvatar
            userId={post.authorId}
            fullName={post.authorName}
            size={36}
            clickable={post.authorRole !== "ADMIN"}
          />

          <div className="min-w-0">

            <div className="flex flex-wrap items-center gap-1.5 text-xs">

              <UserName
                userId={post.authorId}
                fullName={post.authorName}
                role={post.authorRole}
              />

              <span className="text-muted">•</span>

              <span className="text-muted">
                {formatTime(post.createdAt)}
              </span>

            </div>

            {post.authorId && post.authorRole !== "ADMIN" ? (
              <Link
                to={profilePath}
                onClick={(e) => e.stopPropagation()}
                className="mt-1 block text-xs text-muted hover:text-accent hover:underline"
              >
                @{post.username}
              </Link>
            ) : (
              <p className="mt-1 text-xs text-muted">
                @{post.username}
              </p>
            )}

          </div>

        </div>

        {post.complaintStatus && (
          <span
            className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-semibold ${
              statusStyles[post.complaintStatus] ||
              "bg-input text-muted"
            }`}
          >
            {post.complaintStatus.replaceAll("_", " ")}
          </span>
        )}

      </div>

      <PostOwnerMenu post={post} onEdited={() => window.location.reload()} onDeleted={() => window.location.reload()} />

      {/* Title */}

      <Link to={postPath} className="block">

        <h2 className="mt-3 text-xl font-semibold leading-snug hover:text-accent">
          {post.title}
        </h2>

      </Link>

      {/* Location and category */}

      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted">

        <span className="flex items-center gap-1">
          <MapPin size={14} />
          {post.areaName}
        </span>

        {post.categoryName && (
          <span className="rounded-full bg-accent-soft px-3 py-1 text-accent">
            {post.categoryName}
          </span>
        )}

      </div>

      {/* Description */}

      <Link to={postPath} className="block">

        <p className="mt-3 whitespace-pre-wrap wrap-break-word text-sm leading-6">
          {post.description}
        </p>

      </Link>

      {/* Images */}

      {post.imageUrls?.length > 0 && (
        <div className="mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto rounded-xl">

          {post.imageUrls.map((url, index) => (
            <Link
              to={postPath}
              key={`${url}-${index}`}
              className="flex w-full shrink-0 snap-center items-center justify-center overflow-hidden rounded-xl border border-border bg-panel"
            >
              <img
                src={getImageUrl(url)}
                alt={`Post attachment ${index + 1}`}
                loading="lazy"
                className="max-h-125 w-full object-contain"
              />
            </Link>
          ))}

        </div>
      )}

      {/* Actions */}

      <div
        onClick={(e) => e.stopPropagation()}
        className="mt-4 flex flex-wrap items-center gap-2"
      >

        {/* Support and downvote */}

        <div className="flex items-center rounded-full bg-input">

          <button
            type="button"
            onClick={() => handleVote("UPVOTE")}
            disabled={voting || user?.role === "ADMIN"}
            aria-label="Support"
            aria-pressed={votes?.userVote === "UPVOTE"}
            className={`flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold hover:text-accent disabled:opacity-50 ${
              votes?.userVote === "UPVOTE"
                ? "text-accent"
                : ""
            }`}
          >
            <ArrowBigUp
              size={22}
              fill={
                votes?.userVote === "UPVOTE"
                  ? "currentColor"
                  : "none"
              }
            />

            Support

            <span>{votes?.upvotes ?? "—"}</span>

          </button>

          <div className="h-5 w-px bg-border" />

          <button
            type="button"
            onClick={() => handleVote("DOWNVOTE")}
            disabled={voting || user?.role === "ADMIN"}
            aria-label="Downvote"
            aria-pressed={votes?.userVote === "DOWNVOTE"}
            className={`flex items-center gap-1 rounded-full px-3 py-2 hover:text-red-500 disabled:opacity-50 ${
              votes?.userVote === "DOWNVOTE"
                ? "text-red-500"
                : ""
            }`}
          >
            <ArrowBigDown
              size={22}
              fill={
                votes?.userVote === "DOWNVOTE"
                  ? "currentColor"
                  : "none"
              }
            />

            <span className="text-xs font-semibold">
              {votes?.downvotes ?? "—"}
            </span>

          </button>

        </div>

        {/* Comments */}

        <Link
          to={postPath}
          className="flex items-center gap-2 rounded-full bg-input px-4 py-2 text-xs font-semibold hover:opacity-80"
        >
          <MessageCircle size={19} />

          {commentCount ?? "—"}

        </Link>

        {/* Share */}

        <button
          type="button"
          onClick={handleShare}
          className="flex items-center gap-2 rounded-full bg-input px-4 py-2 text-xs font-semibold hover:opacity-80"
        >
          <Share2 size={18} />

          {shareMessage || "Share"}

        </button>

      </div>

      {error && (
        <p className="mt-2 text-xs text-red-500">
          {error}
        </p>
      )}

    </article>
  );
}