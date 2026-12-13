import { useEffect, useState } from "react";
import { UserRound } from "lucide-react";
import { Link } from "react-router-dom";

import api, { getImageUrl } from "../../api/axios";

const profileCache = new Map();

export default function UserAvatar({
  userId,
  fullName,
  size = 36,
  clickable = true,
}) {
  const [profile, setProfile] = useState(null);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    let ignore = false;

    setProfile(null);
    setImageFailed(false);

    if (!userId) return;

    const cached = profileCache.get(userId);

    if (cached && Date.now() - cached.time < 30000) {
      setProfile(cached.data);
      return;
    }

    api.get(`/profiles/${userId}`)
      .then((res) => {
        profileCache.set(userId, {
          data: res.data,
          time: Date.now(),
        });

        if (!ignore) {
          setProfile(res.data);
        }
      })
      .catch(() => {
        if (!ignore) setProfile(null);
      });

    return () => {
      ignore = true;
    };
  }, [userId]);

  const name = profile?.fullName || fullName || "";

  const imageUrl = getImageUrl(
    profile?.profileImageUrl
  );

  const avatar = (
    <div
      style={{
        width: size,
        height: size,
      }}
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-input font-semibold"
    >
      {imageUrl && !imageFailed ? (
        <img
          src={imageUrl}
          alt={name || "Profile picture"}
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : name ? (
        <span
          style={{ fontSize: size * 0.4 }}
          className="text-accent"
        >
          {name.charAt(0).toUpperCase()}
        </span>
      ) : (
        <UserRound size={size * 0.55} />
      )}
    </div>
  );

  if (!clickable || !userId) {
    return avatar;
  }

  return (
    <Link
      to={`/profile/${userId}`}
      onClick={(e) => e.stopPropagation()}
      aria-label={`View ${name || "user"} profile`}
      className="inline-flex shrink-0 rounded-full transition hover:opacity-80"
    >
      {avatar}
    </Link>
  );
}