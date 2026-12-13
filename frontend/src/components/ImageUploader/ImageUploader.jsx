import { useEffect, useState } from "react";
import { ImagePlus, X } from "lucide-react";

function ImagePreview({ file, onRemove, disabled }) {
  const [preview, setPreview] = useState("");

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="relative overflow-hidden rounded-xl border border-border">
      <img
        src={preview}
        alt={file.name}
        className="h-36 w-full object-cover"
      />

      <button
        type="button"
        disabled={disabled}
        onClick={onRemove}
        aria-label="Remove image"
        className="absolute right-2 top-2 rounded-full bg-black/70 p-1.5 text-white"
      >
        <X size={17} />
      </button>
    </div>
  );
}

export default function ImageUploader({
  files,
  setFiles,
  disabled = false,
}) {
  const [error, setError] = useState("");

  function handleFiles(e) {
    const selected = Array.from(e.target.files || []);
    setError("");

    if (files.length + selected.length > 5) {
      setError("Maximum 5 images allowed.");
      e.target.value = "";
      return;
    }

    const invalid = selected.some(
      (file) =>
        !["image/jpeg", "image/png"].includes(file.type) ||
        file.size > 5 * 1024 * 1024
    );

    if (invalid) {
      setError("Only JPG and PNG images up to 5 MB are allowed.");
      e.target.value = "";
      return;
    }

    setFiles((prev) => [...prev, ...selected]);
    e.target.value = "";
  }

  function removeImage(index) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold">
        Attach images
      </h2>

      <label
        className={`flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-border p-8 text-muted ${
          disabled || files.length >= 5
            ? "opacity-50"
            : "cursor-pointer hover:border-accent hover:bg-surface-hover"
        }`}
      >
        <ImagePlus size={32} />

        <span className="text-sm font-medium">
          Click to upload images
        </span>

        <span className="text-xs">
          JPG or PNG · Maximum 5 MB each
        </span>

        <input
          type="file"
          accept="image/jpeg,image/png"
          multiple
          disabled={disabled || files.length >= 5}
          onChange={handleFiles}
          className="hidden"
        />
      </label>

      {files.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {files.map((file, index) => (
            <ImagePreview
              key={`${file.name}-${index}`}
              file={file}
              disabled={disabled}
              onRemove={() => removeImage(index)}
            />
          ))}
        </div>
      )}

      <p className="text-xs text-muted">
        {files.length}/5 images selected
      </p>

      {error && (
        <p className="text-xs text-red-500">{error}</p>
      )}
    </div>
  );
}