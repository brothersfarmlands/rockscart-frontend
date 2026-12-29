import { useEffect, useRef, useState } from "react";
import { Camera, Images } from "lucide-react";
import { toast } from "sonner";
import { Button, Modal } from "./ui";
const MAX_BYTES = 8 * 1024 * 1024;
/** Phones and tablets open their own camera app from a file input; a computer needs the camera shown on the page. */
const hasCameraApp = () => window.matchMedia("(pointer: coarse)").matches;
/** The pop-up that asks where a photo comes from: the camera or the gallery. */
export function PhotoPicker({
  onPhoto,
  onClose,
}: {
  onPhoto: (photo: File) => void;
  onClose: () => void;
}) {
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const [live, setLive] = useState(false);
  const input = (from: "camera" | "gallery") => (
    <input
      ref={from === "camera" ? camera : gallery}
      aria-label={from === "camera" ? "Photo from camera" : "Photo from gallery"}
      type="file"
      hidden
      accept="image/jpeg,image/png,image/webp"
      capture={from === "camera" ? "environment" : undefined}
      onChange={(e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;
        if (file.size > MAX_BYTES) toast.error("Photo must be 8 MB or smaller.");
        else onPhoto(file);
      }}
    />
  );
  if (live)
    return <LiveCamera onPhoto={onPhoto} onClose={() => setLive(false)} />;
  return (
    <Modal title="Add photo" onClose={onClose}>
      {input("camera")}
      {input("gallery")}
      <div className="stack-actions">
        <Button
          onClick={() =>
            hasCameraApp() ? camera.current?.click() : setLive(true)
          }
        >
          <Camera size={18} />
          Open camera
        </Button>
        <Button tone="quiet" onClick={() => gallery.current?.click()}>
          <Images size={18} />
          Open gallery
        </Button>
      </div>
    </Modal>
  );
}
function LiveCamera({
  onPhoto,
  onClose,
}: {
  onPhoto: (photo: File) => void;
  onClose: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let stream: MediaStream | undefined;
    let open = true;
    void (async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment", width: { ideal: 1600 } },
        });
        if (!open) return s.getTracks().forEach((t) => t.stop());
        stream = s;
        if (video.current) video.current.srcObject = s;
      } catch {
        if (open) setFailed(true);
      }
    })();
    return () => {
      open = false;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);
  function take() {
    const v = video.current;
    if (!v) return;
    const canvas = document.createElement("canvas");
    canvas.width = v.videoWidth;
    canvas.height = v.videoHeight;
    canvas.getContext("2d")?.drawImage(v, 0, 0);
    canvas.toBlob(
      (blob) =>
        blob
          ? onPhoto(new File([blob], "delivery.jpg", { type: "image/jpeg" }))
          : toast.error("Unable to take the photo. Please try again."),
      "image/jpeg",
      0.85,
    );
  }
  return (
    <Modal title="Take photo" onClose={onClose}>
      {failed ? (
        <p role="alert">
          The camera could not be opened. Please allow the camera in your
          browser, or go back and open the gallery.
        </p>
      ) : (
        <video
          ref={video}
          className="delivery-photo"
          autoPlay
          playsInline
          muted
          onLoadedData={() => setReady(true)}
        />
      )}
      <div className="actions">
        <Button tone="quiet" onClick={onClose}>
          Back
        </Button>
        {!failed && (
          <Button disabled={!ready} onClick={take}>
            <Camera size={16} />
            Take photo
          </Button>
        )}
      </div>
    </Modal>
  );
}
