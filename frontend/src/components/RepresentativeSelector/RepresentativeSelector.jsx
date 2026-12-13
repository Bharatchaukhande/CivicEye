import { useEffect, useState } from "react";
import {
  Landmark,
  ShieldCheck,
  LoaderCircle,
} from "lucide-react";

import api, { getImageUrl } from "../../api/axios";

export default function RepresentativeSelector({
  areaId,
  selectedIds,
  setSelectedIds,
}) {
  const [representatives, setRepresentatives] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setRepresentatives([]);
    setError("");

    if (!areaId) {
      setLoading(false);
      return;
    }

    let ignore = false;

    setLoading(true);

    api.get("/profiles/representatives", {
      params: { areaId },
    })
      .then((res) => {
        if (!ignore) setRepresentatives(res.data);
      })
      .catch(() => {
        if (!ignore) {
          setError("Unable to load representatives.");
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [areaId]);

  function toggleRepresentative(userId) {
    setSelectedIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : prev.length < 10
        ? [...prev, userId]
        : prev
    );
  }

  return (
    <div className="space-y-3">

      <h2 className="flex items-center gap-2 text-sm font-semibold">
        <Landmark size={18} />
        Tag representatives
      </h2>

      <p className="text-xs text-muted">
        Tag representatives serving the selected area.
        This is optional.
      </p>

      <div className="space-y-2 rounded-xl border border-border p-3">

        {!areaId ? (

          <p className="py-4 text-center text-sm text-muted">
            Select an area first.
          </p>

        ) : loading ? (

          <div className="flex justify-center py-4">
            <LoaderCircle className="animate-spin text-accent" />
          </div>

        ) : error ? (

          <p className="text-sm text-red-500">{error}</p>

        ) : representatives.length === 0 ? (

          <p className="py-4 text-center text-sm text-muted">
            No approved representatives found.
            You can still submit your complaint.
          </p>

        ) : (

          representatives.map((rep) => (
            <label
              key={rep.userId}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 ${
                selectedIds.includes(rep.userId)
                  ? "border-accent bg-accent-soft"
                  : "border-transparent hover:bg-surface-hover"
              }`}
            >

              {rep.profileImageUrl ? (
                <img
                  src={getImageUrl(rep.profileImageUrl)}
                  alt={rep.fullName}
                  className="h-11 w-11 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-input">
                  <Landmark size={21} />
                </div>
              )}

              <div className="min-w-0 flex-1">

                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-semibold">
                    {rep.fullName}
                  </p>

                  <ShieldCheck
                    size={17}
                    className="shrink-0 text-accent"
                  />
                </div>

                <p className="mt-1 text-xs text-muted">
                  {rep.designation}
                  {rep.politicalParty
                    ? ` · ${rep.politicalParty}`
                    : ""}
                </p>

                <p className="mt-1 text-xs text-muted">
                  {rep.assignedAreas
                    ?.map((area) => area.name)
                    .join(", ")}
                </p>

              </div>

              <input
                type="checkbox"
                checked={selectedIds.includes(rep.userId)}
                disabled={
                  selectedIds.length >= 10 &&
                  !selectedIds.includes(rep.userId)
                }
                onChange={() =>
                  toggleRepresentative(rep.userId)
                }
                className="h-4 w-4 accent-accent"
              />

            </label>
          ))

        )}

      </div>

      <p className="text-xs text-muted">
        {selectedIds.length} representative(s) selected
      </p>

    </div>
  );
}