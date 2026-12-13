import { useState } from "react";
import { Link } from "react-router-dom";

import {
  UserRound,
  Landmark,
  Eye,
  EyeOff,
  LoaderCircle,
  CheckCircle,
  X,
} from "lucide-react";

import api, { getErrorMessage } from "../api/axios";

import LocationSelector from "../components/LocationSelector/LocationSelector";

const inputClass =
  "w-full rounded-xl border border-border bg-input px-4 py-3 text-sm outline-none focus:border-accent";

export default function Signup() {
  const [role, setRole] = useState("CITIZEN");

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [areaId, setAreaId] = useState(null);
  const [assignedAreas, setAssignedAreas] = useState([]);

  const [designation, setDesignation] = useState("");
  const [politicalParty, setPoliticalParty] = useState("");
  const [bio, setBio] = useState("");
  const [officialProfileUrl, setOfficialProfileUrl] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [addingArea, setAddingArea] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const isRepresentative = role === "REPRESENTATIVE";

  async function addAssignedArea() {
    if (!areaId || addingArea) return;

    if (assignedAreas.some((area) => area.id === areaId)) {
      setError("This area is already selected.");
      return;
    }

    setAddingArea(true);
    setError("");

    try {
      setAssignedAreas((prev) => [
        ...prev,
        { id: areaId },
      ]);
    } finally {
      setAddingArea(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (!/^[a-zA-Z0-9_]{3,30}$/.test(username)) {
      setError("Username must contain 3–30 letters, numbers or underscores.");
      return;
    }

    if (!isRepresentative && !areaId) {
      setError("Please select your area.");
      return;
    }

    const areaIds = [
      ...new Set([
        ...assignedAreas.map((area) => area.id),
        ...(areaId ? [areaId] : []),
      ]),
    ];

    if (isRepresentative && areaIds.length === 0) {
      setError("Select at least one assigned area.");
      return;
    }

    if (isRepresentative && !designation.trim()) {
      setError("Please enter your designation.");
      return;
    }

    setLoading(true);

    const commonData = {
      fullName: fullName.trim(),
      username: username.trim(),
      email: email.trim(),
      password,
    };

    try {
      if (isRepresentative) {
        await api.post("/auth/signup/representative", {
          ...commonData,
          designation: designation.trim(),
          politicalParty: politicalParty.trim() || null,
          bio: bio.trim() || null,
          officialProfileUrl: officialProfileUrl.trim() || null,
          areaIds,
        });
      } else {
        await api.post("/auth/signup/citizen", {
          ...commonData,
          areaId,
        });
      }

      setSuccess(true);

    } catch (err) {
      setError(
        getErrorMessage(err, "Registration failed. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg px-4 text-text">

        <div className="w-full max-w-md rounded-3xl border border-border p-8 text-center">

          <CheckCircle
            size={60}
            className="mx-auto text-green-500"
          />

          <h1 className="mt-5 text-2xl font-bold">
            Registration successful!
          </h1>

          <p className="mt-3 text-sm text-muted">
            {isRepresentative
              ? "Your account is pending admin approval. You can log in once your account is approved."
              : "Your account is active. You can log in now."}
          </p>

          <Link
            to="/login"
            className="mt-6 block rounded-full bg-accent py-3 font-semibold text-white"
          >
            Go to login
          </Link>

          <Link
            to="/"
            className="mt-4 block text-sm text-muted"
          >
            Continue as guest
          </Link>

        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg px-4 py-10 text-text">

      <div className="mx-auto w-full max-w-xl rounded-3xl border border-border bg-surface p-8">

        <Link to="/" className="text-3xl font-bold">
          Civic<span className="text-accent">Eye</span>
        </Link>

        <h1 className="mt-6 text-2xl font-bold">
          Create your account
        </h1>

        <p className="mt-2 text-sm text-muted">
          Join your community and make a difference.
        </p>

        <form onSubmit={handleSubmit} className="mt-6">

          <fieldset disabled={loading} className="space-y-4">

            {/* Account type */}

            <div className="grid grid-cols-2 gap-3">

              <button
                type="button"
                onClick={() => {
                  setRole("CITIZEN");
                  setError("");
                }}
                className={`flex flex-col items-center gap-2 rounded-xl border p-4 ${
                  !isRepresentative
                    ? "border-accent bg-accent-soft"
                    : "border-border hover:bg-surface-hover"
                }`}
              >
                <UserRound size={28} />
                <span className="text-sm font-semibold">
                  Citizen
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRole("REPRESENTATIVE");
                  setError("");
                }}
                className={`flex flex-col items-center gap-2 rounded-xl border p-4 ${
                  isRepresentative
                    ? "border-accent bg-accent-soft"
                    : "border-border hover:bg-surface-hover"
                }`}
              >
                <Landmark size={28} />
                <span className="text-sm font-semibold">
                  Representative
                </span>
              </button>

            </div>

            {/* Full name */}

            <div>
              <label className="mb-2 block text-sm">
                Full name
              </label>

              <input
                required
                maxLength={100}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className={inputClass}
              />
            </div>

            {/* Username */}

            <div>
              <label className="mb-2 block text-sm">
                Username
              </label>

              <input
                required
                minLength={3}
                maxLength={30}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose a username"
                className={inputClass}
              />
            </div>

            {/* Email */}

            <div>
              <label className="mb-2 block text-sm">
                Email
              </label>

              <input
                type="email"
                required
                maxLength={254}
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className={inputClass}
              />
            </div>

            {/* Password */}

            <div>
              <label className="mb-2 block text-sm">
                Password
              </label>

              <div className="relative">

                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className={`${inputClass} pr-12`}
                />

                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>

              </div>
            </div>

            {/* Confirm password */}

            <div>
              <label className="mb-2 block text-sm">
                Confirm password
              </label>

              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className={inputClass}
              />
            </div>

            {/* Representative fields */}

            {isRepresentative && (
              <div className="space-y-4 border-t border-border pt-4">

                <h2 className="font-semibold">
                  Representative details
                </h2>

                <div>
                  <label className="mb-2 block text-sm">
                    Designation
                  </label>

                  <input
                    required
                    maxLength={100}
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="MLA, MP, Corporator, etc."
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm">
                    Political party (optional)
                  </label>

                  <input
                    maxLength={100}
                    value={politicalParty}
                    onChange={(e) => setPoliticalParty(e.target.value)}
                    placeholder="Party name or Independent"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm">
                    Bio (optional)
                  </label>

                  <textarea
                    rows={3}
                    maxLength={1000}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell us about yourself"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm">
                    Official profile URL (optional)
                  </label>

                  <input
                    type="url"
                    maxLength={1000}
                    value={officialProfileUrl}
                    onChange={(e) => setOfficialProfileUrl(e.target.value)}
                    placeholder="https://..."
                    className={inputClass}
                  />
                </div>

              </div>
            )}

            {/* Location */}

            <div className="border-t border-border pt-4">

              <LocationSelector onAreaChange={setAreaId} />

            </div>

            {/* Multiple assigned areas */}

            {isRepresentative && (
              <div className="space-y-3">

                <button
                  type="button"
                  disabled={!areaId || addingArea}
                  onClick={addAssignedArea}
                  className="rounded-full border border-accent px-4 py-2 text-sm text-accent disabled:opacity-50"
                >
                  + Add assigned area
                </button>

                {assignedAreas.map((area) => (
                  <div
                    key={area.id}
                    className="flex items-center justify-between rounded-xl bg-input px-4 py-3"
                  >
                    <span className="text-sm">
                      Area #{area.id}
                    </span>

                    <button
                      type="button"
                      aria-label="Remove assigned area"
                      onClick={() =>
                        setAssignedAreas((prev) =>
                          prev.filter((item) => item.id !== area.id)
                        )
                      }
                    >
                      <X size={18} />
                    </button>

                  </div>
                ))}

                <p className="text-xs text-muted">
                  Add each area you represent. The currently
                  selected area will also be included.
                </p>

              </div>
            )}

            <p className="rounded-xl bg-input p-3 text-xs text-muted">
              {isRepresentative
                ? "Representative accounts require admin approval before login."
                : "Citizen accounts are active immediately after registration."}
            </p>

          </fieldset>

          {error && (
            <p className="mt-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-500">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-accent py-3 font-semibold text-white disabled:opacity-50"
          >
            {loading && (
              <LoaderCircle size={20} className="animate-spin" />
            )}

            {loading ? "Creating account..." : "Create account"}
          </button>

        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-accent">
            Log in
          </Link>
        </p>

      </div>
    </div>
  );
}