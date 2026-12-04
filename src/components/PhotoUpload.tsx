import { useRef, useState } from "react";
import { Camera, ImagePlus, Trash2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const MAX_FILE_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic"];

interface PhotoUploadProps {
  photoDataUrl: string | undefined;
  photoName: string | undefined;
  onChange: (dataUrl: string | undefined, fileName: string | undefined) => void;
  error?: string | undefined;
}

export function PhotoUpload({ photoDataUrl, photoName, onChange, error }: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | undefined>();
  const [reading, setReading] = useState(false);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type) && !file.type.startsWith("image/")) {
      setLocalError("Please choose a JPG, PNG, or WebP photo.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setLocalError("Photo is over 8 MB. Choose a smaller image.");
      return;
    }

    setLocalError(undefined);
    setReading(true);
    const reader = new FileReader();
    reader.onload = () => {
      setReading(false);
      if (typeof reader.result === "string") {
        onChange(reader.result, file.name);
      } else {
        setLocalError("Could not read that photo. Please try again.");
      }
    };
    reader.onerror = () => {
      setReading(false);
      setLocalError("Could not read that photo. Please try again.");
    };
    reader.readAsDataURL(file);
  }

  function clearPhoto() {
    onChange(undefined, undefined);
    setLocalError(undefined);
    if (inputRef.current) inputRef.current.value = "";
  }

  const displayError = localError ?? error;

  return (
    <div className="space-y-2.5">
      <input
        ref={inputRef}
        id="road-photo-input"
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="sr-only"
        aria-describedby="photo-upload-help"
      />

      {photoDataUrl ? (
        <div className="overflow-hidden rounded-xl border border-border bg-muted/40">
          <div className="relative aspect-video w-full bg-muted">
            <img src={photoDataUrl} alt="Uploaded road problem preview" className="h-full w-full object-cover" />
          </div>
          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
            <span className="truncate text-sm font-medium text-foreground">
              {photoName ?? "Attached photo"}
            </span>
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
                Replace
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={clearPhoto} aria-label="Remove photo">
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={reading}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/30 px-4 py-7 text-center transition-colors hover:border-teal hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
            {reading ? <ImagePlus className="h-5 w-5 animate-pulse" /> : <Camera className="h-5 w-5" />}
          </span>
          <span className="text-sm font-semibold text-foreground">
            {reading ? "Loading photo..." : "Take a photo or upload from device"}
          </span>
          <span id="photo-upload-help" className="max-w-xs text-xs text-muted-foreground">
            JPG, PNG, or WebP up to 8 MB. Stand safely on the curb and include a nearby landmark if possible.
          </span>
        </button>
      )}

      {displayError && (
        <p role="alert" className="flex items-center gap-1.5 text-sm font-medium text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{displayError}</span>
        </p>
      )}
    </div>
  );
}