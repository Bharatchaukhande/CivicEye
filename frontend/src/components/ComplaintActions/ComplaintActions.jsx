import { useEffect, useState } from "react";

import {
  ShieldCheck,
  Wrench,
  CheckCircle,
  CircleAlert,
  Clock,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import ImageUploader from "../ImageUploader/ImageUploader";

import api, { getErrorMessage } from "../../api/axios";

export default function ComplaintActions({
  post,
  onUpdated,
}) {
  const { user } = useAuth();

  const [profile, setProfile] = useState(null);
  const [statusInfo, setStatusInfo] = useState(null);

  const [action, setAction] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const status = post.complaintStatus;

  // Load representative profile

  useEffect(() => {
    let ignore = false;

    setProfile(null);

    if (user?.role === "REPRESENTATIVE") {
      api.get(`/profiles/${user.userId}`)
        .then((res) => {
          if (!ignore) setProfile(res.data);
        })
        .catch(() => {
          if (!ignore) setProfile(null);
        });
    }

    return () => {
      ignore = true;
    };
  }, [user?.userId, user?.role]);

  // Load resolution information

  useEffect(() => {
    let ignore = false;

    api.get(`/posts/complaints/${post.postId}/status`)
      .then((res) => {
        if (!ignore) setStatusInfo(res.data);
      })
      .catch(() => {
        if (!ignore) setStatusInfo(null);
      });

    return () => {
      ignore = true;
    };
  }, [post.postId, status]);

  const isAssignedRepresentative =
    user?.role === "REPRESENTATIVE" &&
    profile?.assignedAreas?.some(
      (area) => area.id === post.areaId
    );

  const isComplaintOwner =
    user?.role === "CITIZEN" &&
    user.userId === post.authorId;

  const canReview =
    isComplaintOwner &&
    status === "RESOLUTION_SUBMITTED";

  const canUpdate =
    isAssignedRepresentative &&
    !["RESOLVED", "RESOLUTION_SUBMITTED"].includes(status);

  function selectAction(value) {
    setAction(value);
    setDescription("");
    setFiles([]);
    setError("");
    setSuccess("");
  }

  function resetForm() {
    setAction("");
    setDescription("");
    setFiles([]);
  }

  async function uploadImages() {
    const imageUrls = [];

    for (const file of files) {
      const formData = new FormData();

      formData.append("file", file);

      const response = await api.post(
        "/images/upload",
        formData
      );

      imageUrls.push(response.data.imageUrl);
    }

    return imageUrls;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (submitting) return;

    if (!description.trim()) {
      setError("Please enter a description.");
      return;
    }

    if (action === "resolve" && files.length === 0) {
      setError("Upload at least one resolution evidence image.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const imageUrls = await uploadImages();

      const response = await api.post(
        `/posts/complaints/${post.postId}/${action}`,
        {
          description: description.trim(),
          imageUrls,
        }
      );

      setStatusInfo(response.data);

      resetForm();

      setSuccess("Complaint updated successfully.");

      await onUpdated();

    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to update complaint.")
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReview(decision) {
    if (submitting) return;

    if (
      decision !== "ACCEPTED" &&
      !description.trim()
    ) {
      setError("Please explain why the issue is not fully resolved.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.post(
        `/posts/complaints/${post.postId}/review`,
        {
          decision,
          feedback:
            description.trim() ||
            "Resolution verified by citizen.",
        }
      );

      setStatusInfo(response.data);

      resetForm();

      setSuccess("Your verification has been submitted.");

      await onUpdated();

    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to submit verification.")
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mt-6 rounded-2xl border border-border p-5">

      <h2 className="flex items-center gap-2 font-semibold">
        <ShieldCheck size={21} className="text-accent" />
        Complaint Resolution
      </h2>

      {/* Current status */}

      <div className="mt-4 rounded-xl bg-input p-4">

        <p className="text-xs text-muted">
          Current status
        </p>

        <p className="mt-1 font-semibold">
          {status?.replaceAll("_", " ")}
        </p>

      </div>

      {/* Resolved information */}

      {status === "RESOLVED" && (
        <div className="mt-4 flex items-start gap-3 rounded-xl bg-green-500/10 p-4 text-green-500">

          <CheckCircle size={22} className="shrink-0" />

          <div>

            <p className="font-semibold">
              Complaint resolved
            </p>

            <p className="mt-1 text-sm">

              {statusInfo?.resolutionMethod === "AUTO_RESOLVED"
                ? "Automatically resolved after the verification period."
                : statusInfo?.resolutionMethod === "CITIZEN_VERIFIED"
                  ? "Resolution verified by the original citizen."
                  : "This complaint has been marked as resolved."}

            </p>

          </div>

        </div>
      )}

      {/* Verification deadline */}

      {status === "RESOLUTION_SUBMITTED" && (
        <div className="mt-4 flex items-start gap-3 rounded-xl bg-yellow-500/10 p-4 text-yellow-500">

          <Clock size={22} className="shrink-0" />

          <div>

            <p className="font-semibold">
              Awaiting citizen verification
            </p>

            <p className="mt-1 text-sm">
              The complaint will automatically resolve if
              the citizen does not respond within 7 days.
            </p>

            {statusInfo?.verificationDeadline && (
              <p className="mt-2 text-xs">
                Deadline:{" "}
                {new Date(
                  statusInfo.verificationDeadline
                ).toLocaleString()}
              </p>
            )}

          </div>

        </div>
      )}

      {/* Representative actions */}

      {canUpdate && (
        <div className="mt-5">

          <h3 className="mb-3 text-sm font-semibold">
            Representative Actions
          </h3>

          <div className="flex flex-wrap gap-2">

            {status === "REPORTED" && (
              <button
                disabled={submitting}
                onClick={() => selectAction("acknowledge")}
                className="flex items-center gap-2 rounded-full bg-blue-500/10 px-4 py-2 text-sm font-semibold text-blue-500"
              >
                <ShieldCheck size={18} />
                Acknowledge
              </button>
            )}

            <button
              disabled={submitting}
              onClick={() => selectAction("progress")}
              className="flex items-center gap-2 rounded-full bg-yellow-500/10 px-4 py-2 text-sm font-semibold text-yellow-500"
            >
              <Wrench size={18} />
              Update Progress
            </button>

            <button
              disabled={submitting}
              onClick={() => selectAction("resolve")}
              className="flex items-center gap-2 rounded-full bg-green-500/10 px-4 py-2 text-sm font-semibold text-green-500"
            >
              <CheckCircle size={18} />
              Submit Resolution
            </button>

          </div>

        </div>
      )}

      {/* Representative action form */}

      {canUpdate && action && (
        <form
          onSubmit={handleSubmit}
          className="mt-5 space-y-4 rounded-xl border border-border p-4"
        >

          <h3 className="font-semibold">

            {action === "acknowledge"
              ? "Acknowledge Complaint"
              : action === "progress"
                ? "Post Progress Update"
                : "Submit Resolution Evidence"}

          </h3>

          <textarea
            required
            disabled={submitting}
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              action === "resolve"
                ? "Explain how the issue was resolved..."
                : "Describe the action taken..."
            }
            className="w-full rounded-xl border border-border bg-input p-3 text-sm outline-none focus:border-accent"
          />

          {action !== "acknowledge" && (
            <div>

              <p className="mb-2 text-sm font-semibold">
                {action === "resolve"
                  ? "Resolution evidence (required)"
                  : "Progress images (optional)"}
              </p>

              <ImageUploader
                files={files}
                setFiles={setFiles}
                disabled={submitting}
              />

            </div>
          )}

          <div className="flex justify-end gap-3">

            <button
              type="button"
              disabled={submitting}
              onClick={resetForm}
              className="rounded-full bg-input px-4 py-2 text-sm"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >

              {submitting && (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              )}

              {submitting ? "Submitting..." : "Submit"}

            </button>

          </div>

        </form>
      )}

      {/* Citizen verification */}

      {canReview && (
        <div className="mt-5 space-y-4">

          <h3 className="font-semibold">
            Verify Resolution
          </h3>

          <p className="text-sm text-muted">
            Review the representative's evidence in the
            complaint timeline before making your decision.
          </p>

          <textarea
            rows={3}
            disabled={submitting}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter your feedback..."
            className="w-full rounded-xl border border-border bg-input p-3 text-sm outline-none focus:border-accent"
          />

          <div className="flex flex-wrap gap-2">

            <button
              disabled={submitting}
              onClick={() => handleReview("ACCEPTED")}
              className="flex items-center gap-2 rounded-full bg-green-500/10 px-4 py-2 text-sm font-semibold text-green-500"
            >
              <CheckCircle size={18} />
              Accept Resolution
            </button>

            <button
              disabled={submitting}
              onClick={() => handleReview("PARTIAL")}
              className="flex items-center gap-2 rounded-full bg-yellow-500/10 px-4 py-2 text-sm font-semibold text-yellow-500"
            >
              <Wrench size={18} />
              Partially Resolved
            </button>

            <button
              disabled={submitting}
              onClick={() => handleReview("REJECTED")}
              className="flex items-center gap-2 rounded-full bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-500"
            >
              <CircleAlert size={18} />
              Reject Resolution
            </button>

          </div>

        </div>
      )}

      {error && (
        <p className="mt-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-500">
          {error}
        </p>
      )}

      {success && (
        <p className="mt-4 rounded-xl bg-green-500/10 p-3 text-sm text-green-500">
          {success}
        </p>
      )}

    </section>
  );
}