import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PlaybackButton({ playing, onToggle }: { playing: boolean; onToggle: () => void }) {
  const label = playing ? "Pause simulation" : "Play simulation";
  return <Button type="button" variant="outline" size="icon" onClick={onToggle}
    aria-label={label} title={label} aria-pressed={playing} className="h-10 w-10 shrink-0 bg-card/95 shadow">
    {playing ? <Pause /> : <Play />}
  </Button>;
}