import { useCallback, useMemo, useState } from "react";
import type { CommandEntry, TabId } from "./types";
import { parseIntent } from "./lib/intentParser";
import { generateId } from "./lib/storage";
import { useLifeData } from "./hooks/useLifeData";
import { useSpeechRecognition } from "./hooks/useSpeechRecognition";
import { useSpeechSynthesis } from "./hooks/useSpeechSynthesis";
import { Header } from "./components/Header";
import { VoiceOrb } from "./components/VoiceOrb";
import { TabNav } from "./components/TabNav";
import { TodaySummary } from "./components/TodaySummary";
import { TaskPanel } from "./components/TaskPanel";
import { ReminderPanel } from "./components/ReminderPanel";
import { HabitPanel } from "./components/HabitPanel";
import { NotesPanel } from "./components/NotesPanel";
import { CommandHistory } from "./components/CommandHistory";

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>("today");
  const [lastResponse, setLastResponse] = useState("");
  const [commands, setCommands] = useState<CommandEntry[]>([]);

  const {
    data,
    applyIntent,
    toggleTask,
    deleteTask,
    toggleReminder,
    deleteReminder,
    logHabit,
    deleteHabit,
    deleteNote,
  } = useLifeData();

  const { speak, cancel, isSpeaking } = useSpeechSynthesis();

  const handleVoiceResult = useCallback(
    (transcript: string) => {
      const intent = parseIntent(transcript, data);

      if (intent.action !== "unknown" && intent.action !== "help" && intent.action !== "daily_briefing" &&
          intent.action !== "list_tasks" && intent.action !== "list_reminders" &&
          intent.action !== "list_habits" && intent.action !== "list_notes") {
        applyIntent(intent);
      }

      setLastResponse(intent.response);
      speak(intent.response);

      const entry: CommandEntry = {
        id: generateId(),
        transcript,
        intent,
        timestamp: new Date().toISOString(),
      };
      setCommands((prev) => [entry, ...prev].slice(0, 20));

      if (intent.action === "add_task" || intent.action === "complete_task" || intent.action === "list_tasks") {
        setActiveTab(intent.action === "list_tasks" ? "tasks" : "tasks");
      } else if (intent.action.startsWith("add_reminder") || intent.action.startsWith("list_reminder")) {
        setActiveTab("reminders");
      } else if (intent.action.startsWith("add_habit") || intent.action.startsWith("log_habit") || intent.action.startsWith("list_habit")) {
        setActiveTab("habits");
      } else if (intent.action.startsWith("add_note") || intent.action.startsWith("list_note")) {
        setActiveTab("notes");
      }
    },
    [data, applyIntent, speak]
  );

  const {
    isListening,
    isSupported,
    interimTranscript,
    startListening,
    stopListening,
  } = useSpeechRecognition({ onResult: handleVoiceResult });

  const handleToggleVoice = useCallback(() => {
    if (isSpeaking) {
      cancel();
      return;
    }
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, isSpeaking, cancel, startListening, stopListening]);

  const counts = useMemo(
    () => ({
      today: 0,
      tasks: data.tasks.filter((t) => !t.completed).length,
      reminders: data.reminders.filter((r) => !r.completed).length,
      habits: data.habits.length,
      notes: data.notes.length,
    }),
    [data]
  );

  return (
    <div className="relative min-h-screen overflow-hidden bg-surface text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-voice-idle/20 blur-3xl" />
        <div className="absolute -right-32 top-1/3 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-indigo-600/10 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-lg flex-col">
        <Header />

        <section className="flex flex-col items-center px-6 py-6">
          <VoiceOrb
            isListening={isListening}
            isSpeaking={isSpeaking}
            isSupported={isSupported}
            interimTranscript={interimTranscript}
            onToggle={handleToggleVoice}
          />
        </section>

        <div className="px-4 pb-3">
          <CommandHistory commands={commands} lastResponse={lastResponse} />
        </div>

        <TabNav active={activeTab} onChange={setActiveTab} counts={counts} />

        <main className="flex-1 overflow-y-auto px-4 py-4 pb-8">
          {activeTab === "today" && <TodaySummary data={data} />}
          {activeTab === "tasks" && (
            <TaskPanel
              tasks={data.tasks}
              onToggle={toggleTask}
              onDelete={deleteTask}
            />
          )}
          {activeTab === "reminders" && (
            <ReminderPanel
              reminders={data.reminders}
              onToggle={toggleReminder}
              onDelete={deleteReminder}
            />
          )}
          {activeTab === "habits" && (
            <HabitPanel
              habits={data.habits}
              onLog={logHabit}
              onDelete={deleteHabit}
            />
          )}
          {activeTab === "notes" && (
            <NotesPanel notes={data.notes} onDelete={deleteNote} />
          )}
        </main>
      </div>
    </div>
  );
}
