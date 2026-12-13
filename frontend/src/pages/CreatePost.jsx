import IssueMap from "../components/Map/IssueMap";
import { useEffect, useState } from "react";

import {
  ArrowLeft,
  Megaphone,
  MessagesSquare,
  LocateFixed,
  LoaderCircle,
  MapPin,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import LocationSelector from "../components/LocationSelector/LocationSelector";
import ImageUploader from "../components/ImageUploader/ImageUploader";
import RepresentativeSelector from "../components/RepresentativeSelector/RepresentativeSelector";

import api, { getErrorMessage } from "../api/axios";

const inputClass =
  "w-full rounded-xl border border-border bg-input px-4 py-3 text-sm outline-none focus:border-accent";

export default function CreatePost() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [postType, setPostType] = useState(
    user?.role === "CITIZEN" ? "COMPLAINT" : "REGULAR",
  );

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [areaId, setAreaId] = useState(null);

  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const [severity, setSeverity] = useState("MEDIUM");

  const [locationAddress, setLocationAddress] = useState("");
  const [coordinates, setCoordinates] = useState(null);
  const [locating, setLocating] = useState(false);

  const [representativeIds, setRepresentativeIds] = useState([]);
  const [files, setFiles] = useState([]);

  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [error, setError] = useState("");
  const [locationError, setLocationError] = useState("");

  const [analyzing, setAnalyzing] = useState(false);
  const [aiMessage, setAiMessage] = useState("");
  async function analyzeImage() {
    if (!files.length) return;
    setAnalyzing(true);
    setAiMessage("");
    try {
      const data = new FormData();
      data.append("file", files[0]);
      const { data: result } = await api.post("/ai/analyze", data, {
        timeout: 75000,
      });
      if (!result.relevant) {
        setAiMessage(
          "AI could not identify a civic issue. You may continue manually.",
        );
        return;
      }
      setTitle(result.title);
      setDescription(result.description);
      setSeverity(result.severity);
      const category = categories.find((c) => c.name === result.category);
      if (category) setCategoryId(String(category.categoryId));
      setAiMessage(
        "Review the AI suggestions before submitting. Suggested action: " +
          result.action,
      );
    } catch (e) {
      setAiMessage(getErrorMessage(e, "AI unavailable. Continue manually."));
    } finally {
      setAnalyzing(false);
    }
  }

  const isComplaint = postType === "COMPLAINT";

  useEffect(() => {
    if (!isComplaint) return;

    let ignore = false;

    api
      .get("/posts/categories")
      .then((res) => {
        if (!ignore) setCategories(res.data);
      })
      .catch(() => {
        if (!ignore) setError("Unable to load categories.");
      });

    return () => {
      ignore = true;
    };
  }, [isComplaint]);

  function handleAreaChange(id) {
    setAreaId(id);
    setRepresentativeIds([]);
  }

  async function detectAddress(point) {
    setCoordinates(point);
    setLocationError("");
    setLocationAddress("");
    setLocating(true);

    try {
      const response = await api.get("/locations/reverse", {
        params: {
          lat: point.latitude,
          lon: point.longitude,
        },
        timeout: 20000,
      });

      const address = response.data.address;

      if (!address) {
        throw new Error("Address not found");
      }

      setLocationAddress(address.slice(0, 500));
    } catch (err) {
      setLocationError(
        "Coordinates captured, but address detection failed. Enter the address manually.",
      );
    } finally {
      setLocating(false);
    }
  }

  function getCurrentLocation() {
    setLocationError("");

    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported.");
      return;
    }

    setLocating(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        detectAddress({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (err) => {
        setLocationError(
          err.code === 1
            ? "Location permission denied."
            : "Unable to get current GPS location. Select a location on the map.",
        );

        setLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 30000,
        maximumAge: 60000,
      },
    );
  }

  async function uploadImages() {
    const imageUrls = [];

    for (let i = 0; i < files.length; i++) {
      setLoadingMessage(`Uploading image ${i + 1} of ${files.length}...`);

      const formData = new FormData();
      formData.append("file", files[i]);

      const response = await api.post("/images/upload", formData);

      imageUrls.push(response.data.imageUrl);
    }

    return imageUrls;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (loading || locating) return;

    setError("");

    if (!title.trim() || !description.trim()) {
      setError("Title and description are required.");
      return;
    }

    if (!areaId) {
      setError("Please select an area.");
      return;
    }

    if (isComplaint && user?.role !== "CITIZEN") {
      setError("Only citizens can create complaints.");
      return;
    }

    if (isComplaint && !categoryId) {
      setError("Please select a complaint category.");
      return;
    }

    setLoading(true);

    try {
      const imageUrls = await uploadImages();

      setLoadingMessage("Publishing your post...");

      const commonData = {
        title: title.trim(),
        description: description.trim(),
        areaId,
        imageUrls,
      };

      if (isComplaint) {
        await api.post("/posts/complaints", {
          ...commonData,
          categoryId: Number(categoryId),
          severity,
          locationAddress: locationAddress.trim() || null,
          latitude: coordinates?.latitude ?? null,
          longitude: coordinates?.longitude ?? null,
          representativeIds,
        });
      } else {
        await api.post("/posts", commonData);
      }

      navigate("/", { replace: true });
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to publish your post. Please try again."),
      );
    } finally {
      setLoading(false);
      setLoadingMessage("");
    }
  }

  return (
    <div className="min-h-screen bg-bg px-4 py-8 text-text">
      <div className="mx-auto max-w-[800px]">
        <Link
          to="/"
          className="mb-6 flex items-center gap-2 text-sm text-muted hover:text-text"
        >
          <ArrowLeft size={19} />
          Back to feed
        </Link>

        <h1 className="text-3xl font-bold">Create a post</h1>

        <p className="mt-2 text-sm text-muted">
          Share an update or report an issue in your community.
        </p>

        <form onSubmit={handleSubmit} className="mt-6">
          <fieldset disabled={loading || analyzing} className="space-y-6">
            {/* Post type */}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {user?.role === "CITIZEN" && (
                <button
                  type="button"
                  onClick={() => setPostType("COMPLAINT")}
                  className={`flex items-center gap-4 rounded-2xl border p-4 text-left ${
                    isComplaint
                      ? "border-accent bg-accent-soft"
                      : "border-border hover:bg-surface-hover"
                  }`}
                >
                  <Megaphone size={27} className="text-accent" />

                  <div>
                    <p className="font-semibold">Complaint</p>

                    <p className="mt-1 text-xs text-muted">
                      Report a local civic issue
                    </p>
                  </div>
                </button>
              )}

              <button
                type="button"
                onClick={() => setPostType("REGULAR")}
                className={`flex items-center gap-4 rounded-2xl border p-4 text-left ${
                  !isComplaint
                    ? "border-accent bg-accent-soft"
                    : "border-border hover:bg-surface-hover"
                }`}
              >
                <MessagesSquare size={27} className="text-accent" />

                <div>
                  <p className="font-semibold">Community Post</p>

                  <p className="mt-1 text-xs text-muted">
                    Share news or start a discussion
                  </p>
                </div>
              </button>
            </div>

            {/* Title */}

            <div>
              <label className="mb-2 block text-sm font-semibold">Title</label>

              <input
                required
                maxLength={250}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  isComplaint
                    ? "What issue are you reporting?"
                    : "Give your post a title"
                }
                className={inputClass}
              />

              <p className="mt-1 text-right text-xs text-muted">
                {title.length}/250
              </p>
            </div>

            {/* Description */}

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Description
              </label>

              <textarea
                required
                rows={6}
                maxLength={10000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  isComplaint
                    ? "Describe the civic issue..."
                    : "Share something with your community..."
                }
                className={`${inputClass} resize-y`}
              />

              <p className="mt-1 text-right text-xs text-muted">
                {description.length}/10000
              </p>
            </div>

            {/* Location */}

            <LocationSelector onAreaChange={handleAreaChange} />

            {/* Complaint fields */}

            {isComplaint && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Category
                    </label>

                    <select
                      required
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select category</option>

                      {categories.map((category) => (
                        <option
                          key={category.categoryId}
                          value={category.categoryId}
                        >
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Severity
                    </label>

                    <select
                      value={severity}
                      onChange={(e) => setSeverity(e.target.value)}
                      className={inputClass}
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                      <option value="CRITICAL">Critical</option>
                    </select>
                  </div>
                </div>

                {/* GPS location */}

                <div className="space-y-3">
                  <h2 className="flex items-center gap-2 text-sm font-semibold">
                    <MapPin size={18} />
                    Exact location (optional)
                  </h2>

                  <input
                    value={locationAddress}
                    maxLength={500}
                    onChange={(e) => setLocationAddress(e.target.value)}
                    placeholder="Street name, landmark or address"
                    className={inputClass}
                  />

                  <button
                    type="button"
                    disabled={locating}
                    onClick={getCurrentLocation}
                    className="flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm hover:bg-surface-hover"
                  >
                    {locating ? (
                      <LoaderCircle size={18} className="animate-spin" />
                    ) : (
                      <LocateFixed size={18} />
                    )}

                    {locating ? "Getting location..." : "Use current location"}
                  </button>

                  <p className="text-xs text-muted">
                    Only attach a location relevant to the complaint.
                    Coordinates will be public.
                  </p>

                  <p className="text-xs text-muted">
                    Click the map to select the exact incident location.
                  </p>
                  <IssueMap
                    point={coordinates}
                    onPick={(point) => {
                      if (!locating) detectAddress(point);
                    }}
                  />
                  {coordinates && (
                    <div className="rounded-xl bg-accent-soft p-3 text-sm text-accent">
                      <p>Location captured successfully.</p>

                      <p className="mt-1 text-sm">
                        {locating
                          ? "Detecting address..."
                          : locationAddress || "Address not available"}
                      </p>

                      <button
                        type="button"
                        disabled={locating}
                        onClick={() => {
                          setCoordinates(null);
                          setLocationAddress("");
                          setLocationError("");
                        }}
                        className="mt-2 text-xs underline"
                      >
                        Remove location
                      </button>
                    </div>
                  )}

                  {locationError && (
                    <p className="text-xs text-red-500">{locationError}</p>
                  )}
                </div>

                {/* Tag representatives */}

                <RepresentativeSelector
                  areaId={areaId}
                  selectedIds={representativeIds}
                  setSelectedIds={setRepresentativeIds}
                />
              </>
            )}

            {/* Image uploader */}

            <ImageUploader
              files={files}
              setFiles={setFiles}
              disabled={loading}
            />

            {isComplaint && (
              <div className="space-y-2">
                <p className="text-xs text-muted">
                  Analyze the first image using Google Gemini. The image is sent
                  to Google for analysis. Avoid private or identifying images.
                </p>
                <button
                  type="button"
                  disabled={!files.length || analyzing || loading}
                  onClick={analyzeImage}
                  className="rounded-full border border-border px-4 py-2 text-sm font-semibold disabled:opacity-50"
                >
                  {analyzing ? "Analyzing..." : "Analyze with AI"}
                </button>
                {aiMessage && (
                  <p role="status" className="text-sm text-muted">
                    {aiMessage}
                  </p>
                )}
              </div>
            )}
          </fieldset>

          {error && (
            <div className="mt-5 rounded-xl bg-red-500/10 p-4 text-sm text-red-500">
              {error}
            </div>
          )}

          {/* Submit buttons */}

          <div className="mt-8 flex items-center justify-end gap-3 border-t border-border pt-5">
            <button
              type="button"
              disabled={loading}
              onClick={() => navigate("/")}
              className="rounded-full border border-border px-6 py-3 text-sm font-semibold hover:bg-surface-hover"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || locating || analyzing}
              className="flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white"
            >
              {loading ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  {loadingMessage}
                </>
              ) : isComplaint ? (
                "Submit Complaint"
              ) : (
                "Publish Post"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
