import { useEffect, useState } from "react";

import {
  Clock,
  CheckCircle,
  CircleAlert,
  Wrench,
  ShieldCheck,
  History,
} from "lucide-react";

import api, { getImageUrl } from "../../api/axios";

const updateConfig = {
  ACKNOWLEDGMENT: {
    label: "Complaint acknowledged",
    icon: ShieldCheck,
    color: "text-blue-500",
  },
  PROGRESS: {
    label: "Progress update",
    icon: Wrench,
    color: "text-yellow-500",
  },
  RESOLUTION: {
    label: "Resolution submitted",
    icon: CheckCircle,
    color: "text-blue-500",
  },
  CITIZEN_ACCEPTED: {
    label: "Resolution verified by citizen",
    icon: CheckCircle,
    color: "text-green-500",
  },
  CITIZEN_REJECTED: {
    label: "Resolution rejected",
    icon: CircleAlert,
    color: "text-red-500",
  },
  CITIZEN_PARTIAL: {
    label: "Partially resolved",
    icon: Wrench,
    color: "text-yellow-500",
  },
  AUTO_RESOLVED: {
    label: "Automatically resolved",
    icon: CheckCircle,
    color: "text-green-500",
  },
};

export default function ComplaintTimeline({
  postId,
  createdAt,
  refreshKey = 0,
}) {
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    api.get(`/posts/complaints/${postId}/timeline`)
      .then((res) => {
        if (!ignore) {
          setUpdates(
            [...res.data].sort(
              (a, b) =>
                new Date(a.createdAt) - new Date(b.createdAt)
            )
          );
          setError("");
        }
      })
      .catch(() => {
        if (!ignore) setError("Unable to load complaint history.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [postId, refreshKey]);

  return (
    <section className="mt-6 rounded-2xl border border-border p-5">

      <h2 className="flex items-center gap-2 font-semibold">
        <History size={21} />
        Complaint Timeline
      </h2>

      {loading ? (
        <p className="mt-4 text-sm text-muted">
          Loading timeline...
        </p>
      ) : error ? (
        <p className="mt-4 text-sm text-red-500">{error}</p>
      ) : (
        <div className="ml-3 mt-6 space-y-6 border-l border-border pl-6">

          <div className="relative">

            <div className="absolute -left-9 flex h-6 w-6 items-center justify-center rounded-full bg-bg text-accent">
              <Clock size={20} />
            </div>

            <h3 className="text-sm font-semibold">
              Complaint reported
            </h3>

            <p className="mt-1 text-xs text-muted">
              {new Date(createdAt).toLocaleString()}
            </p>

            <p className="mt-2 text-sm text-muted">
              The complaint was submitted by the citizen.
            </p>

          </div>

          {updates.map((update) => {
            const config = updateConfig[update.updateType] || {
              label: update.updateType.replaceAll("_", " "),
              icon: Clock,
              color: "text-muted",
            };

            const Icon = config.icon;

            return (
              <div key={update.updateId} className="relative">

                <div
                  className={`absolute -left-9 flex h-6 w-6 items-center justify-center rounded-full bg-bg ${config.color}`}
                >
                  <Icon size={20} />
                </div>

                <h3 className={`text-sm font-semibold ${config.color}`}>
                  {config.label}
                </h3>

                <p className="mt-1 text-xs text-muted">
                  {update.authorName || "System"} ·{" "}
                  {new Date(update.createdAt).toLocaleString()}
                </p>

                <p className="mt-2 whitespace-pre-wrap text-sm">
                  {update.description}
                </p>

                {update.imageUrls?.length > 0 && (
                  <div className="mt-3 grid grid-cols-2 gap-2">

                    {update.imageUrls.map((url, index) => (
                      <a
                        key={index}
                        href={getImageUrl(url)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <img
                          src={getImageUrl(url)}
                          alt={`Update evidence ${index + 1}`}
                          className="h-32 w-full rounded-xl border border-border object-cover"
                        />
                      </a>
                    ))}

                  </div>
                )}

              </div>
            );
          })}

        </div>
      )}

    </section>
  );
}