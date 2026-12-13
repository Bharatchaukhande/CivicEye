import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  UserRound,
  Camera,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import api, {
  getImageUrl,
  getErrorMessage,
} from "../api/axios";

export default function EditProfile() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [imageUrl, setImageUrl] = useState(null);

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    let ignore = false;

    api.get(`/profiles/${user.userId}`)
      .then((res) => {
        if (!ignore) {
          setFullName(res.data.fullName || "");
          setBio(res.data.bio || "");
          setImageUrl(res.data.profileImageUrl);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setLoadFailed(true);
          setError(
            getErrorMessage(err, "Unable to load profile.")
          );
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [user.userId]);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }

    const url = URL.createObjectURL(file);

    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleImageChange(e) {
    const selected = e.target.files?.[0];

    if (!selected) return;

    setError("");

    if (
      !["image/jpeg", "image/png"].includes(selected.type)
    ) {
      setError("Only JPG and PNG images are allowed.");
      return;
    }

    if (selected.size > 5 * 1024 * 1024) {
      setError("Image size must be below 5 MB.");
      return;
    }

    setFile(selected);
  }

  function removeImage() {
    setFile(null);
    setImageUrl(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (saving || loadFailed) return;

    setSaving(true);
    setError("");

    try {
      let finalImageUrl = imageUrl;

      if (file) {
        const formData = new FormData();

        formData.append("file", file);

        const upload = await api.post(
          "/images/upload",
          formData
        );

        finalImageUrl = upload.data.imageUrl;
      }

      const response = await api.put("/profiles/me", {
        fullName: fullName.trim(),
        bio: bio.trim(),
        profileImageUrl: finalImageUrl,
      });

      setUser((previous) => ({
        ...previous,
        fullName: response.data.fullName,
      }));

      navigate(`/profile/${user.userId}`, {
        replace: true,
      });

    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to update profile.")
      );
    } finally {
      setSaving(false);
    }
  }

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

  const displayImage = preview || getImageUrl(imageUrl);

  return (
    <div className="min-h-screen bg-bg px-4 py-8 text-text">

      <main className="mx-auto max-w-xl">

        <Link
          to={`/profile/${user.userId}`}
          className="mb-6 flex items-center gap-2 text-sm text-muted"
        >
          <ArrowLeft size={20} />
          Back to profile
        </Link>

        <h1 className="text-2xl font-bold">
          Edit Profile
        </h1>

        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-6 rounded-2xl border border-border p-6"
        >

          <fieldset
            disabled={saving || loadFailed}
            className="space-y-6"
          >

            {/* Profile image */}

            <div className="flex flex-col items-center gap-3">

              <div className="relative">

                <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border border-border bg-input">

                  {displayImage ? (
                    <img
                      src={displayImage}
                      alt="Profile preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserRound size={48} />
                  )}

                </div>

                <label className="absolute bottom-0 right-0 cursor-pointer rounded-full bg-accent p-2 text-white">

                  <Camera size={19} />

                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    onChange={handleImageChange}
                    className="hidden"
                  />

                </label>

              </div>

              {displayImage && (
                <button
                  type="button"
                  onClick={removeImage}
                  className="text-xs text-red-500"
                >
                  Remove profile picture
                </button>
              )}

              <p className="text-xs text-muted">
                JPG or PNG · Maximum 5 MB
              </p>

            </div>

            {/* Full name */}

            <div>

              <label className="mb-2 block text-sm font-semibold">
                Full Name
              </label>

              <input
                type="text"
                required
                maxLength={100}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-border bg-input p-3 outline-none focus:border-accent"
              />

            </div>

            {/* Bio */}

            <div>

              <label className="mb-2 block text-sm font-semibold">
                Bio
              </label>

              <textarea
                rows={4}
                maxLength={500}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell people about yourself..."
                className="w-full resize-y rounded-xl border border-border bg-input p-3 outline-none focus:border-accent"
              />

              <p className="mt-1 text-right text-xs text-muted">
                {bio.length}/500
              </p>

            </div>

          </fieldset>

          {error && (
            <p className="rounded-xl bg-red-500/10 p-3 text-sm text-red-500">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3">

            <Link
              to={`/profile/${user.userId}`}
              className="rounded-full bg-input px-5 py-2.5 text-sm font-semibold"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving || loadFailed || !fullName.trim()}
              className="flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >

              {saving && (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              )}

              {saving ? "Saving..." : "Save Changes"}

            </button>

          </div>

        </form>

      </main>

    </div>
  );
}