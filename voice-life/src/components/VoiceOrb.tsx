import { Mic, MicOff, Volume2 } from "lucide-react";

interface VoiceOrbProps {
  isListening: boolean;
  isSpeaking: boolean;
  isSupported: boolean;
  interimTranscript: string;
  onToggle: () => void;
}

export function VoiceOrb({
  isListening,
  isSpeaking,
  isSupported,
  interimTranscript,
  onToggle,
}: VoiceOrbProps) {
  const status = !isSupported
    ? "Voice not supported in this browser"
    : isListening
      ? "Listening..."
      : isSpeaking
        ? "Speaking..."
        : "Tap to speak";

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        type="button"
        onClick={onToggle}
        disabled={!isSupported}
        aria-label={isListening ? "Stop listening" : "Start listening"}
        className="group relative flex h-32 w-32 items-center justify-center rounded-full transition-transform active:scale-95 disabled:opacity-50"
      >
        {(isListening || isSpeaking) && (
          <>
            <span className="absolute inset-0 animate-pulse-ring rounded-full bg-voice-active/30" />
            <span
              className="absolute inset-[-12px] animate-pulse-ring rounded-full bg-voice-pulse/20"
              style={{ animationDelay: "0.5s" }}
            />
          </>
        )}

        <span
          className={`absolute inset-2 rounded-full bg-gradient-to-br transition-all duration-300 ${
            isListening
              ? "from-voice-active to-indigo-600 shadow-lg shadow-voice-active/40"
              : isSpeaking
                ? "from-accent-dim to-emerald-600 shadow-lg shadow-accent/30"
                : "from-voice-idle to-indigo-700 shadow-lg shadow-voice-idle/30 group-hover:shadow-voice-active/40"
          }`}
        />

        <span className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-surface/20 backdrop-blur-sm">
          {isListening ? (
            <MicOff className="h-9 w-9 text-white" />
          ) : isSpeaking ? (
            <Volume2 className="h-9 w-9 text-white animate-pulse" />
          ) : (
            <Mic className="h-9 w-9 text-white" />
          )}
        </span>
      </button>

      <div className="text-center">
        <p className="text-sm font-medium text-white/70">{status}</p>
        {interimTranscript && (
          <p className="mt-2 max-w-xs text-sm italic text-accent-glow animate-fade-up">
            "{interimTranscript}"
          </p>
        )}
      </div>
    </div>
  );
}
