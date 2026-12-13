import UserAvatar from "../UserAvatar/UserAvatar";
import UserName from "../UserName/UserName";
import { useEffect, useState } from "react";
import { MessageCircle, Reply, Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api, { getErrorMessage } from "../../api/axios";

function CommentItem({
  comment,
  comments,
  user,
  onReply,
  onEdit,
  onDelete,
  depth = 0,
}) {
  const replies = comments.filter(
    (item) => item.parentCommentId === comment.commentId
  );

  const isOwner = user?.userId === comment.authorId;

  return (
    <div className="mt-4">
      <div className="flex gap-3">

        <UserAvatar userId={comment.deleted || comment.authorRole === "ADMIN" ? null : comment.authorId} fullName={comment.deleted ? "" : comment.authorName} clickable={!comment.deleted && comment.authorRole !== "ADMIN"} />

        <div className="min-w-0 flex-1">

          <div className="flex flex-wrap items-center gap-2 text-xs">

            <UserName userId={comment.deleted ? null : comment.authorId} fullName={comment.deleted ? "[deleted]" : comment.authorName} role={comment.authorRole} />

            <span className="text-muted">
              {new Date(comment.createdAt).toLocaleDateString()}
            </span>

          </div>

          <p className="mt-2 whitespace-pre-wrap wrap-break-word text-sm">
            {comment.content}
          </p>

          {!comment.deleted && user && (
            <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-muted">

              {user.role !== "ADMIN" && (
                <button
                  onClick={() => onReply(comment)}
                  className="flex items-center gap-1 hover:text-text"
                >
                  <Reply size={15} />
                  Reply
                </button>
              )}

              {isOwner && (
                <button
                  onClick={() => onEdit(comment)}
                  className="flex items-center gap-1 hover:text-text"
                >
                  <Pencil size={14} />
                  Edit
                </button>
              )}

              {(isOwner || user.role === "ADMIN") && (
                <button
                  onClick={() => onDelete(comment.commentId)}
                  className="flex items-center gap-1 hover:text-red-500"
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              )}

            </div>
          )}

        </div>
      </div>

      {replies.length > 0 && (
        <div
          className={`border-l border-border ${
            depth < 4 ? "ml-4 pl-4" : "ml-1 pl-2"
          }`}
        >
          {replies.map((reply) => (
            <CommentItem
              key={reply.commentId}
              comment={reply}
              comments={comments}
              user={user}
              onReply={onReply}
              onEdit={onEdit}
              onDelete={onDelete}
              depth={depth + 1}
            />
          ))}
        </div>
      )}

    </div>
  );
}

export default function CommentSection({ postId }) {
  const { user } = useAuth();

  const [comments, setComments] = useState([]);
  const [content, setContent] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function loadComments() {
    const response = await api.get(`/posts/${postId}/comments`);
    setComments(response.data);
  }

  useEffect(() => {
    let ignore = false;

    api.get(`/posts/${postId}/comments`)
      .then((res) => {
        if (!ignore) setComments(res.data);
      })
      .catch(() => {
        if (!ignore) setError("Unable to load comments.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [postId]);

  function resetForm() {
    setContent("");
    setReplyTo(null);
    setEditing(null);
  }

  function handleReply(comment) {
    setEditing(null);
    setReplyTo(comment);
    setContent("");

    document.getElementById("comment-input")?.focus();
  }

  function handleEdit(comment) {
    setReplyTo(null);
    setEditing(comment);
    setContent(comment.content);

    document.getElementById("comment-input")?.focus();
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!content.trim() || submitting) return;

    setSubmitting(true);
    setError("");

    try {
      if (editing) {
        await api.patch(
          `/posts/${postId}/comments/${editing.commentId}`,
          { content: content.trim() }
        );
      } else {
        await api.post(`/posts/${postId}/comments`, {
          content: content.trim(),
          parentCommentId: replyTo?.commentId || null,
        });
      }

      resetForm();
      await loadComments();

    } catch (err) {
      setError(getErrorMessage(err, "Unable to save comment."));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(commentId) {
    if (!window.confirm("Delete this comment?")) return;

    setError("");

    try {
      await api.delete(
        `/posts/${postId}/comments/${commentId}`
      );

      resetForm();
      await loadComments();

    } catch (err) {
      setError(getErrorMessage(err, "Unable to delete comment."));
    }
  }

  const rootComments = comments.filter(
    (comment) => comment.parentCommentId == null
  );

  const commentCount = comments.filter(
    (comment) => !comment.deleted
  ).length;

  return (
    <section className="mt-6 border-t border-border pt-5">

      <h2 className="flex items-center gap-2 text-lg font-semibold">
        <MessageCircle size={21} />
        Comments ({commentCount})
      </h2>

      {user && user.role !== "ADMIN" ? (
        <form onSubmit={handleSubmit} className="mt-4">

          {(replyTo || editing) && (
            <div className="mb-2 flex items-center justify-between text-xs text-accent">

              <span>
                {editing
                  ? "Editing your comment"
                  : `Replying to ${replyTo.authorName}`}
              </span>

              <button type="button" onClick={resetForm}>
                Cancel
              </button>

            </div>
          )}

          <textarea
            id="comment-input"
            required
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Join the conversation..."
            className="w-full resize-y rounded-2xl border border-border bg-input p-4 text-sm outline-none focus:border-accent"
          />

          <div className="mt-2 flex justify-end">

            <button
              disabled={submitting || !content.trim()}
              className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {submitting
                ? "Submitting..."
                : editing
                  ? "Save changes"
                  : replyTo
                    ? "Reply"
                    : "Comment"}
            </button>

          </div>
        </form>
      ) : !user ? (
        <p className="mt-4 rounded-xl bg-input p-4 text-sm text-muted">
          <Link to="/login" className="font-semibold text-accent">
            Log in
          </Link>{" "}
          to join the conversation.
        </p>
      ) : null}

      {error && (
        <p className="mt-3 text-sm text-red-500">{error}</p>
      )}

      {loading ? (
        <p className="py-6 text-sm text-muted">
          Loading comments...
        </p>
      ) : rootComments.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted">
          No comments yet. Start the conversation.
        </p>
      ) : (
        <div className="mt-5">
          {rootComments.map((comment) => (
            <CommentItem
              key={comment.commentId}
              comment={comment}
              comments={comments}
              user={user}
              onReply={handleReply}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

    </section>
  );
}