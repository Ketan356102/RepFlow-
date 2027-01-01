"use client";

import {
  DumbbellIcon,
  VolumeIcon,
  FlameIcon,
  ClockIcon,
  ZapIcon,
  PlayIcon,
  Loader2Icon,
} from "lucide-react";

import { useState } from "react";
import { useRouter } from "next/navigation";

import type { FitnessPlan } from "@/lib/types";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { SectionTag } from "@/components/shared/section-tag";
import { Framed } from "@/components/shared/framed";

interface WorkoutExercise {
  name: string;
  sets: number | string;
  reps: number | string;
}

interface WorkoutDay {
  day: string;
  focus: string;
  duration: string;
  caloriesBurned: number | string;
  exercises?: WorkoutExercise[];
}

interface WorkoutTabProps {
  planId?: string | null;
  plan: FitnessPlan;
  isSpeaking: boolean;
  speakingSection: string | null;
  onSpeak: () => void;
  onStopSpeak: () => void;
  onSelectItem: (
    type: "exercise" | "meal",
    data: WorkoutExercise
  ) => void;
}

export function WorkoutTab({
  planId,
  plan,
  isSpeaking,
  speakingSection,
  onSpeak,
  onStopSpeak,
  onSelectItem,
}: WorkoutTabProps) {
  const router = useRouter();

  const [startingDay, setStartingDay] = useState<string | null>(null);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);

  const workoutDays = plan.workoutPlan ?? [];
  const selectedDay = workoutDays[selectedDayIndex];

  const isWorkoutSpeaking =
    isSpeaking && speakingSection === "workout";

  const handleStartWorkout = async (day: WorkoutDay) => {
    if (startingDay) return;

    setStartingDay(day.day);

    try {
      const response = await fetch("/api/workout-session/start", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...(planId ? { fitnessPlanId: planId } : {}),
          workoutName: `${day.day} - ${day.focus}`,
          workoutType: "HOME",
        }),
      });

      const contentType = response.headers.get("content-type");

      if (!contentType?.includes("application/json")) {
        throw new Error(
          "Server returned an invalid response. Please check the API route."
        );
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || data?.error || "Failed to start workout."
        );
      }

      if (!data.sessionId) {
        throw new Error("Workout session ID was not returned.");
      }

      router.push(`/workout/${data.sessionId}`);
    } catch (error) {
      console.error("Start workout error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Something went wrong while starting your workout."
      );
    } finally {
      setStartingDay(null);
    }
  };

  if (workoutDays.length === 0 || !selectedDay) {
    return (
      <div className="p-6 text-center text-muted-foreground bg-secondary/20 rounded-lg border border-border">
        No workout plan data was generated. Please try regenerating your
        fitness plan.
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <SectionTag>
            <DumbbellIcon className="h-4 w-4 mr-2 inline" /> Workout Plan
        </SectionTag>

        <Button
          size="sm"
          variant="outline"
          onClick={isWorkoutSpeaking ? onStopSpeak : onSpeak}
          aria-label={isWorkoutSpeaking ? "Stop workout narration" : "Listen to workout plan"}
        >
          <VolumeIcon className="h-4 w-4 mr-1" />
          {isWorkoutSpeaking ? "Stop" : "Listen"}
        </Button>
      </div>

      {/* Warmup */}
      {plan.warmup && plan.warmup.length > 0 && (
        <section>
          <h4 className="font-display text-md font-bold mb-3 flex items-center gap-2">
            <FlameIcon className="h-4 w-4 text-orange-500" />
            Warm-up Routine
          </h4>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {plan.warmup.map((exercise, index) => (
              <button
                key={`${exercise.name}-${index}`}
                type="button"
                onClick={() => onSelectItem("exercise", exercise)}
                className="w-full rounded-md border border-border bg-secondary/30 px-3 py-3 text-left text-xs transition hover:border-primary/40 hover:bg-secondary"
              >
                <span className="font-semibold">
                  {exercise.name}
                </span>

                <div className="font-mono text-muted-foreground mt-1">
                  {exercise.sets} sets · {exercise.reps}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Day Selector */}
      <section>
        <ScrollArea className="w-full whitespace-nowrap pb-4">
          <div className="flex w-max space-x-2 p-1">
            {workoutDays.map((day, index) => (
              <button
                key={`${day.day}-${index}`}
                type="button"
                onClick={() => setSelectedDayIndex(index)}
                aria-pressed={selectedDayIndex === index}
                className={`px-6 py-3 rounded-md text-sm font-bold transition-all border ${
                  selectedDayIndex === index
                    ? "bg-primary border-primary text-primary-foreground shadow-sm scale-[1.02]"
                    : "bg-transparent border-border text-muted-foreground hover:bg-secondary hover:text-foreground hover:border-muted-foreground/30"
                }`}
              >
                {day.day}
              </button>
            ))}
          </div>

          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </section>

      {/* Selected Workout */}
      <div className="animate-in fade-in zoom-in duration-300">
        <Framed>
          <Card className="hover-lift gap-3 shadow-xl bg-card border-none">

            <CardHeader className="pb-0 text-center">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary mb-1">
                {selectedDay.day}
              </p>

              <CardTitle className="font-display text-2xl">
                {selectedDay.focus}
              </CardTitle>

              <div className="flex flex-wrap justify-center items-center gap-4 font-mono text-sm text-muted-foreground mt-2">
                <span className="flex items-center gap-1">
                  <ClockIcon className="h-4 w-4 text-blue-500" />
                  {selectedDay.duration}
                </span>

                <span className="flex items-center gap-1">
                  <FlameIcon className="h-4 w-4 text-orange-500" />
                  {selectedDay.caloriesBurned} kcal
                </span>
              </div>
            </CardHeader>

            <CardContent className="space-y-6 pt-6">

              {/* Start Workout */}
              <Button
                size="lg"
                className="w-full text-lg h-14 font-bold tracking-wide"
                onClick={() => handleStartWorkout(selectedDay)}
                disabled={startingDay !== null}
              >
                {startingDay === selectedDay.day ? (
                  <>
                    <Loader2Icon className="mr-2 h-5 w-5 animate-spin" />
                    Preparing Workout...
                  </>
                ) : (
                  <>
                    Start Workout
                    <PlayIcon className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>

              {/* Exercises */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                  Exercises ({selectedDay.exercises?.length ?? 0})
                </h4>

                {selectedDay.exercises?.length ? (
                  selectedDay.exercises.map((exercise, index) => (
                    <button
                      key={`${exercise.name}-${index}`}
                      type="button"
                      onClick={() =>
                        onSelectItem("exercise", exercise)
                      }
                      className="w-full rounded-xl border border-border/50 bg-background/50 backdrop-blur-sm p-4 text-left transition hover:border-primary/40 hover:bg-primary/5 group flex items-center gap-4 shadow-sm overflow-hidden"
                    >
                      <div className="flex-1 min-w-0">
                        <span className="font-bold text-base group-hover:text-primary transition-colors">
                          {exercise.name}
                        </span>

                        <div className="font-mono text-xs text-muted-foreground mt-2 flex flex-wrap items-center gap-3">
                          <span className="bg-background/50 px-2 py-1 rounded">
                            Sets: {exercise.sets}
                          </span>

                          <span className="bg-background/50 px-2 py-1 rounded">
                            Reps: {exercise.reps}
                          </span>
                        </div>
                      </div>

                      <span className="text-sm font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap hidden sm:block">
                        View details &gt;
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-6 border border-dashed rounded-lg">
                    No exercises available for this workout.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </Framed>
      </div>

      {/* Cooldown */}
      {plan.cooldown && plan.cooldown.length > 0 && (
        <section>
          <h4 className="font-display text-md font-bold mb-3 flex items-center gap-2">
            <ZapIcon className="h-4 w-4 text-blue-500" />
            Cool-down Routine
          </h4>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {plan.cooldown.map((exercise, index) => (
              <button
                key={`${exercise.name}-${index}`}
                type="button"
                onClick={() =>
                  onSelectItem("exercise", exercise)
                }
                className="w-full rounded-md border border-border bg-secondary/30 px-3 py-3 text-left text-xs transition hover:border-primary/40 hover:bg-secondary"
              >
                <span className="font-semibold">
                  {exercise.name}
                </span>

                <div className="font-mono text-muted-foreground mt-1">
                  {exercise.sets} sets · {exercise.reps}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}