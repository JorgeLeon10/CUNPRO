import { useContext } from "react";
import { AppAudioContext } from "./AudioProvider";

export function useAudio() {
  const ctx = useContext(AppAudioContext);
  if (!ctx) throw new Error("useAudio must be used within <AudioProvider>");
  return ctx;
}
