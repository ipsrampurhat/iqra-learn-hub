import { useEffect, useRef, useState } from "react";
import { Camera, Upload, X, Check } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type Props = {
  /** Existing photo to show (already a viewable URL). */
  currentUrl?: string | null | undefined;
  onPick: (file: File | null) => void;
  className?: string | undefined;
};

/** Square photo picker with file upload and live camera capture. */
export function PhotoCapture({ currentUrl, onPick, className }: Props) {
  const [preview, setPreview] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const shown = preview ?? currentUrl ?? null;

  function accept(file: File) {
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Please choose a photo under 5 MB.");
      return;
    }
    setPreview(URL.createObjectURL(file));
    onPick(file);
  }

  return (
    <div className={cn("flex items-start gap-4", className)}>
      <div className="relative size-28 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
        {shown ? (
          <img src={shown} alt="Student photograph" className="size-full object-cover" />
        ) : (
          <div className="grid size-full place-items-center text-center text-[0.65rem] text-muted-foreground">
            No photo
          </div>
        )}
        {preview && (
          <button
            type="button"
            aria-label="Remove photo"
            onClick={() => {
              setPreview(null);
              onPick(null);
              if (fileRef.current) fileRef.current.value = "";
            }}
            className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-destructive text-destructive-foreground"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
            <Upload className="mr-2 size-4" /> Upload
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => setCameraOpen(true)}>
            <Camera className="mr-2 size-4" /> Camera
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Passport-style photo, square crop works best on ID cards. JPG or PNG, up to 5 MB.
        </p>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) accept(file);
          }}
        />
      </div>

      <CameraDialog
        open={cameraOpen}
        onOpenChange={setCameraOpen}
        onCapture={(file) => {
          accept(file);
          setCameraOpen(false);
        }}
      />
    </div>
  );
}

function CameraDialog({
  open,
  onOpenChange,
  onCapture,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCapture: (file: File) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!open) return;
    let stream: MediaStream | null = null;
    let cancelled = false;

    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: "user", width: 720, height: 720 } })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          void videoRef.current.play();
          setReady(true);
        }
      })
      .catch(() => {
        toast.error("Camera unavailable. Please upload a photo instead.");
        onOpenChange(false);
      });

    return () => {
      cancelled = true;
      setReady(false);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [open, onOpenChange]);

  function shoot() {
    const video = videoRef.current;
    if (!video) return;
    const size = Math.min(video.videoWidth, video.videoHeight);
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(
      video,
      (video.videoWidth - size) / 2,
      (video.videoHeight - size) / 2,
      size,
      size,
      0,
      0,
      size,
      size,
    );
    canvas.toBlob(
      (blob) => {
        if (blob) onCapture(new File([blob], "photo.jpg", { type: "image/jpeg" }));
      },
      "image/jpeg",
      0.9,
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Take a photograph</DialogTitle>
        </DialogHeader>
        <div className="overflow-hidden rounded-lg bg-muted">
          <video ref={videoRef} playsInline muted className="aspect-square w-full object-cover" />
        </div>
        <Button type="button" onClick={shoot} disabled={!ready}>
          <Check className="mr-2 size-4" /> Use this photo
        </Button>
      </DialogContent>
    </Dialog>
  );
}
