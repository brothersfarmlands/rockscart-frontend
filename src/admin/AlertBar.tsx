import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BellRing, Check, Volume2 } from "lucide-react";
import { api } from "./api";
import { dateTime } from "./format";
import { A, Button, useAction } from "./ui";
interface OrderAlert {
  id: string;
  orderId: string;
  message: string;
  createdAt: string;
}
let audio: AudioContext | null = null;
/** Browsers only allow sound after the person has clicked something on the page. */
async function soundReady() {
  audio ??= new AudioContext();
  // resume() never settles while the browser still blocks sound, so it must not be waited for alone.
  await Promise.race([
    audio.resume().catch(() => undefined),
    new Promise((done) => setTimeout(done, 300)),
  ]);
  return audio.state === "running";
}
/** Three short rising beeps. */
async function ring() {
  if (!(await soundReady()) || !audio) return false;
  [660, 880, 1100].forEach((frequency, i) => {
    const start = audio!.currentTime + i * 0.22;
    const tone = audio!.createOscillator();
    const volume = audio!.createGain();
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0.3, start);
    volume.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
    tone.connect(volume).connect(audio!.destination);
    tone.start(start);
    tone.stop(start + 0.2);
  });
  return true;
}
/** Alerts from packers and the 10-minute timer, on top of every admin page, with a sound for each new one. */
export function AlertBar() {
  const { data: alerts = [] } = useQuery({
    queryKey: ["/admin/order-alerts"],
    queryFn: () => api.get<OrderAlert[]>("/admin/order-alerts"),
    refetchInterval: 8_000,
    refetchIntervalInBackground: true,
  });
  const heard = useRef(new Set<string>());
  const [muted, setMuted] = useState(false);
  const { busy, run } = useAction();
  useEffect(() => {
    const unlock = () => {
      void soundReady().then((ok) => ok && setMuted(false));
    };
    window.addEventListener("pointerdown", unlock);
    return () => window.removeEventListener("pointerdown", unlock);
  }, []);
  useEffect(() => {
    const fresh = alerts.filter((a) => !heard.current.has(a.id));
    fresh.forEach((a) => heard.current.add(a.id));
    if (fresh.length) void ring().then((ok) => setMuted(!ok));
  }, [alerts]);
  if (!alerts.length) return null;
  return (
    <section className="order-alerts" aria-label="Order alerts" role="alert">
      {muted && (
        <Button onClick={() => void ring().then((ok) => setMuted(!ok))}>
          <Volume2 size={16} />
          Turn on alert sound
        </Button>
      )}
      {alerts.map((a) => (
        <div className="order-alert" key={a.id}>
          <BellRing size={20} />
          <div className="grow">
            <strong>{a.message}</strong>
            <small>{dateTime(a.createdAt)}</small>
          </div>
          <A to={`/admin/orders/${a.orderId}`} className="btn btn-quiet">
            Open order
          </A>
          <Button
            tone="quiet"
            disabled={busy}
            onClick={() =>
              run(
                () => api.post(`/admin/order-alerts/${a.id}/resolve`),
                "Alert closed",
              )
            }
          >
            <Check size={16} />
            Done
          </Button>
        </div>
      ))}
    </section>
  );
}
