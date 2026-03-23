import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface Step {
  id: number;
  title: string;
  description: string;
}

interface StepIndicatorProps {
  steps: Step[];
  currentStep: number;
  userRole?: 'user' | 'admin' | null;
}

export function StepIndicator({ steps, currentStep, userRole }: StepIndicatorProps) {
  return (
    <nav aria-label="Progress" className="w-full">
      <ol className="flex items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = currentStep > step.id;
          const isCurrent = currentStep === step.id;
          const isPending = currentStep < step.id;

          return (
            <li key={step.id} className="relative flex-1">
              <div className="flex flex-col items-center">
                {/* Step circle */}
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-medium transition-all duration-200",
                    isCompleted && (
                      userRole === 'user' 
                        ? 'bg-blue-600/20 border-blue-600 text-blue-400'
                        : userRole === 'admin'
                        ? 'bg-purple-600/20 border-purple-600 text-purple-400'
                        : 'bg-blue-600/20 border-blue-600 text-blue-400'
                    ),
                    isCurrent && (
                      userRole === 'user'
                        ? 'bg-blue-600 border-transparent text-white'
                        : userRole === 'admin'
                        ? 'bg-purple-600 border-transparent text-white'
                        : 'bg-blue-600 border-transparent text-white'
                    ),
                    isPending && "bg-slate-700 border-slate-600 text-slate-400"
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    <span>{step.id}</span>
                  )}
                </div>

                {/* Step title and description */}
                <div className="mt-3 text-center">
                  <p
                    className={cn(
                      "text-sm font-medium",
                      isCurrent && (
                        userRole === 'user'
                          ? 'text-blue-400'
                          : userRole === 'admin'
                          ? 'text-purple-400'
                          : 'text-blue-400'
                      ),
                      !isCurrent && "text-muted-foreground"
                    )}
                  >
                    {step.title}
                  </p>
                  <p className={cn(
                    "hidden text-xs sm:block",
                    isCurrent && (
                      userRole === 'user'
                        ? 'text-blue-300/70'
                        : userRole === 'admin'
                        ? 'text-purple-300/70'
                        : 'text-blue-300/70'
                    ),
                    !isCurrent && "text-muted-foreground"
                  )}>
                    {step.description}
                  </p>
                </div>
              </div>

              {/* Connector line */}
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    "absolute left-[calc(50%+24px)] top-5 h-0.5 w-[calc(100%-48px)] transition-colors duration-200",
                    isCompleted && (
                      userRole === 'user'
                        ? 'bg-blue-600/40'
                        : userRole === 'admin'
                        ? 'bg-purple-600/40'
                        : 'bg-blue-600/40'
                    ),
                    !isCompleted && "bg-slate-700"
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
