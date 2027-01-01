
"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MuscleSelector } from "@/components/muscle-selector";
import { LoadingScreen } from "@/components/loading-screen";
import { Highlight } from "@/components/shared/highlight";
import { Pill } from "@/components/shared/pill";

import {
  ArrowRightIcon,
  CrosshairIcon,
  InfoIcon,
  DownloadIcon,
  AlertCircleIcon,
  Trash2Icon,
} from "lucide-react";

import { RefreshIcon } from "@/components/icons";

import type { FitnessPlan } from "@/lib/types";
import Image from "next/image";

import { generateFitnessPlanPDF } from "@/lib/pdf-export";
import { usePlanStore } from "@/hooks/use-plan-store";
import { useTargetMuscleStore } from "@/hooks/use-target-muscle-store";

export default function TargetMusclePage() {
  const { userProfile, fetchFitnessPlan } = usePlanStore();

  const {
    miniPlan,
    targetMuscles,
    setMiniPlan,
    setTargetMuscles,
    loadTargetMuscleState,
  } = useTargetMuscleStore();

  const [isInitializing, setIsInitializing] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize page
  useEffect(() => {
    let isMounted = true;

    const initialize = async () => {
      try {
        loadTargetMuscleState();

        if (!userProfile) {
          await fetchFitnessPlan();
        }
      } catch (err) {
        console.error("Initialization error:", err);

        if (isMounted) {
          setError("Unable to load your fitness profile. Please try again.");
        }
      } finally {
        if (isMounted) {
          setIsInitializing(false);
        }
      }
    };

    initialize();

    return () => {
      isMounted = false;
    };
  }, []);

  // Toggle selected muscle
  const toggleMuscle = useCallback(
    (muscle: string) => {
      const updatedMuscles = targetMuscles.includes(muscle)
        ? targetMuscles.filter((item) => item !== muscle)
        : [...targetMuscles, muscle];

      setTargetMuscles(updatedMuscles);
      setError(null);
    },
    [targetMuscles, setTargetMuscles]
  );

  // Generate targeted workout plan
  const handleGenerate = async () => {
    if (!userProfile) {
      setError("Your fitness profile is unavailable. Please reload the page.");
      return;
    }

    if (targetMuscles.length === 0) {
      setError("Please select at least one muscle group.");
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const updatedProfile = {
        ...userProfile,
        targetMuscles: [...targetMuscles],
      };

      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          profile: updatedProfile,
          isRegenerate: true,
          saveToDb: false,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.error || data?.message || "Failed to generate workout plan."
        );
      }

      if (!data || !Array.isArray(data.workoutPlan)) {
        throw new Error("The generated workout plan has an invalid format.");
      }

      setMiniPlan(data as FitnessPlan);
    } catch (err) {
      console.error("Plan generation error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to generate your targeted workout plan."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  // Clear targeted plan
  const handleClear = () => {
    setMiniPlan(null);
    setTargetMuscles([]);
    setError(null);
  };

  // Export targeted plan
  const handleExport = async () => {
    if (!userProfile || !miniPlan) {
      setError("No workout plan available to export.");
      return;
    }

    setIsExporting(true);
    setError(null);

    try {
      await generateFitnessPlanPDF(miniPlan, userProfile);
    } catch (err) {
      console.error("PDF export error:", err);
      setError("Unable to export your workout plan. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  // Remove duplicate exercises while preserving their original order
  const exercises = Array.from(
    new Map(
      (miniPlan?.workoutPlan ?? [])
        .flatMap((day) => day.exercises ?? [])
        .filter((exercise) => exercise?.name)
        .map((exercise) => [exercise.name.trim().toLowerCase(), exercise])
    ).values()
  );

  // Loading screen
  if (isInitializing) {
    return (
      <LoadingScreen
        message="Loading muscle map..."
        subtitle="Target Focus"
      />
    );
  }

  // Generating screen
  if (isGenerating) {
    return (
      <LoadingScreen
        message="AI is crafting your customized target plan..."
        subtitle="Target Focus"
      />
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto animate-in fade-in duration-500 space-y-8 pb-12">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-border/40">
        <div className="space-y-3">
          <Pill>Advanced AI Tuning</Pill>

          <h2 className="font-display text-3xl font-bold tracking-tight text-foreground">
            Target <Highlight>Specific Muscles</Highlight>
          </h2>

          <p className="text-muted-foreground">
            Select the precise muscle groups you want to focus on for your
            next workout plan.
          </p>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-destructive"
        >
          <AlertCircleIcon className="h-5 w-5 shrink-0 mt-0.5" />

          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Main section */}
      <div className="grid lg:grid-cols-3 gap-8">

        {/* Muscle selection */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-card shadow-sm border-border overflow-hidden">

            <CardHeader className="bg-muted/30 border-b border-border/50">
              <CardTitle className="text-lg flex items-center gap-2">
                <CrosshairIcon className="h-5 w-5 text-primary" />
                Interactive Muscle Map
              </CardTitle>

              <CardDescription>
                Click on any muscle group to toggle its selection.
              </CardDescription>
            </CardHeader>

            <CardContent className="p-0">
              <div className="flex flex-col sm:flex-row divide-y sm:divide-y-0 sm:divide-x divide-border">

                {/* Front muscle map */}
                <div className="flex-1 flex flex-col items-center py-10 px-4 bg-gradient-to-br from-background to-secondary/20 relative group">

                  <h3 className="absolute top-4 left-6 text-sm font-semibold uppercase tracking-wider text-muted-foreground group-hover:text-primary transition-colors">
                    Anterior (Front)
                  </h3>

                  <MuscleSelector
                    type="anterior"
                    selectedMuscles={targetMuscles}
                    onSelectMuscle={toggleMuscle}
                    className="w-full max-w-[300px] h-[500px]"
                  />
                </div>

                {/* Back muscle map */}
                <div className="flex-1 flex flex-col items-center py-10 px-4 bg-gradient-to-br from-secondary/20 to-background relative group">

                  <h3 className="absolute top-4 left-6 text-sm font-semibold uppercase tracking-wider text-muted-foreground group-hover:text-primary transition-colors">
                    Posterior (Back)
                  </h3>

                  <MuscleSelector
                    type="posterior"
                    selectedMuscles={targetMuscles}
                    onSelectMuscle={toggleMuscle}
                    className="w-full max-w-[300px] h-[500px]"
                  />
                </div>

              </div>
            </CardContent>
          </Card>
        </div>

        {/* Selected targets */}
        <div className="space-y-6">
          <Card className="shadow-sm border-primary/20 sticky top-24">

            <CardHeader>
              <CardTitle>Selected Targets</CardTitle>

              <CardDescription>
                Your AI coach will tailor the plan to these muscles.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">

              <div className="min-h-[120px] bg-secondary/30 rounded-xl p-4 border border-border/50">

                {targetMuscles.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground space-y-3 py-4">

                    <div className="relative w-20 h-20 opacity-50">
                      <Image
                        src="/clipart/undraw_athletes-training_koqa.svg"
                        alt="Select muscles"
                        fill
                        className="object-contain"
                      />
                    </div>

                    <p className="text-sm">
                      Click the interactive map to select muscles.
                    </p>

                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">

                    {targetMuscles.map((muscle) => (
                      <span
                        key={muscle}
                        className="px-3 py-1.5 bg-primary/10 text-primary text-sm font-medium rounded-full capitalize animate-in zoom-in duration-200"
                      >
                        {muscle.replace(/-/g, " ")}
                      </span>
                    ))}

                  </div>
                )}

              </div>

              <div className="space-y-4">

                <Button
                  size="lg"
                  className="w-full font-bold shadow-md h-14 text-base group"
                  onClick={handleGenerate}
                  disabled={
                    targetMuscles.length === 0 ||
                    isGenerating ||
                    !userProfile
                  }
                >

                  <CrosshairIcon className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />

                  Generate Custom Plan

                  <ArrowRightIcon className="ml-2 h-4 w-4 opacity-70 group-hover:translate-x-1 transition-transform" />

                </Button>

                <p className="text-xs text-center text-muted-foreground leading-relaxed px-4">
                  This generates a targeted workout without replacing your
                  main fitness plan.
                </p>

              </div>
            </CardContent>
          </Card>
        </div>

      </div>

      {/* Generated mini plan */}
      {miniPlan && (
        <div className="mt-12 space-y-6 animate-in slide-in-from-bottom-8 duration-700">

          {/* Plan header */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-border/40 pb-4">

            <div>
              <h3 className="text-2xl font-display font-bold">
                Your Targeted Mini-Plan
              </h3>

              <p className="text-muted-foreground text-sm">
                Focusing specifically on your selected muscles.
              </p>
            </div>

            <div className="flex items-center gap-3">

              <Button
                variant="ghost"
                className="font-medium text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={handleClear}
                disabled={isExporting}
              >
                <Trash2Icon className="mr-2 h-4 w-4" />
                Clear
              </Button>

              <Button
                variant="outline"
                className="font-medium shadow-sm"
                onClick={handleExport}
                disabled={isExporting}
              >

                {isExporting ? (
                  <RefreshIcon className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <DownloadIcon className="mr-2 h-4 w-4" />
                )}

                {isExporting ? "Exporting..." : "Export PDF"}

              </Button>

            </div>
          </div>

          {/* Exercise cards */}
          {exercises.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-muted-foreground">
                No exercises were found in this targeted plan.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6">

              {exercises.map((exercise, index) => (
                <Card
                  key={`${exercise.name}-${index}`}
                  className="overflow-hidden border-border/50 shadow-sm animate-in fade-in duration-500"
                  style={{
                    animationDelay: `${index * 100}ms`,
                  }}
                >

                  <div className="p-6 space-y-6 bg-card w-full">

                    {/* Exercise title and details */}
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">

                      <h4 className="text-2xl font-bold font-display text-primary">
                        {exercise.name}
                      </h4>

                      <div className="flex flex-wrap gap-2 shrink-0">

                        <span className="bg-primary/10 text-primary text-xs font-bold px-3 py-1.5 rounded-md uppercase tracking-wider">
                          {exercise.sets} Sets
                        </span>

                        <span className="bg-primary/10 text-primary text-xs font-bold px-3 py-1.5 rounded-md uppercase tracking-wider">
                          {exercise.reps}
                        </span>

                        {exercise.restTime && (
                          <span className="bg-secondary text-secondary-foreground text-xs font-bold px-3 py-1.5 rounded-md uppercase tracking-wider">
                            {exercise.restTime} Rest
                          </span>
                        )}

                      </div>
                    </div>

                    {/* Instructions */}
                    <div className="space-y-4">

                      <div>
                        <h5 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1">

                          <InfoIcon className="h-4 w-4" />

                          How to perform

                        </h5>

                        <p className="text-sm leading-relaxed text-foreground/90">
                          {exercise.instructions ||
                            "Follow standard form for this exercise."}
                        </p>
                      </div>

                      {/* Notes and equipment */}
                      {(exercise.notes ||
                        (exercise.equipment &&
                          exercise.equipment.length > 0)) && (

                        <div className="bg-secondary/30 rounded-lg p-4 border border-border/50">

                          <h5 className="text-xs font-bold uppercase tracking-wider text-orange-500 mb-2 flex items-center gap-1">

                            <CrosshairIcon className="h-4 w-4" />

                            Key things to keep in mind

                          </h5>

                          {exercise.notes && (
                            <p className="text-sm leading-relaxed text-foreground/80">
                              {exercise.notes}
                            </p>
                          )}

                          {exercise.equipment &&
                            exercise.equipment.length > 0 && (

                              <div className="mt-3 pt-3 border-t border-border/50 flex flex-wrap gap-2 items-center">

                                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                  Equipment:
                                </span>

                                {exercise.equipment.map((equipment) => (
                                  <span
                                    key={equipment}
                                    className="text-xs bg-background border border-border px-2 py-1 rounded-md"
                                  >
                                    {equipment}
                                  </span>
                                ))}

                              </div>
                            )}

                        </div>
                      )}

                    </div>

                  </div>
                </Card>
              ))}

            </div>
          )}

        </div>
      )}

    </div>
  );
}
