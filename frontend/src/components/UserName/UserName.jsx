import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

export default function UserName({
  userId,
  fullName,
  role,
  className = "",
}) {
  if (!userId || role === "ADMIN") {
    return (
      <span className={className}>
        {fullName || "[deleted]"}
      </span>
    );
  }

  return (
    <Link
      to={`/profile/${userId}`}
      onClick={(e) => e.stopPropagation()}
      className={`inline-flex items-center gap-1 font-semibold hover:underline ${className}`}
    >
      {fullName}

      {role === "REPRESENTATIVE" && (
        <ShieldCheck
          size={16}
          className="shrink-0 text-accent"
        />
      )}
    </Link>
  );
}