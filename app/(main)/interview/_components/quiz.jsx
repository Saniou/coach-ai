"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Languages, Lightbulb, Loader2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import AILoader from "@/components/ai-loader";
import { generateQuiz, saveQuizResult } from "@/actions/interview";
import { QUIZ_LANGUAGES } from "@/lib/quiz-languages";
import useFetch from "@/hooks/use-fetch";
import { cn } from "@/lib/utils";
import QuizResult from "./quiz-result";

// UI chrome follows the quiz language (Ukrainian or English; other quiz
// languages keep English chrome, the questions themselves are translated).
const UI = {
  en: {
    ready: "Ready to test your knowledge?",
    intro: "10 questions specific to your industry and skills. Take your time and pick the best answer.",
    language: "Quiz language",
    start: "Start quiz",
    generating: "Generating your quiz",
    steps: ["Reading your profile…", "Picking relevant topics…", "Writing questions…", "Checking answers…"],
    question: (n, t) => `Question ${n} of ${t}`,
    explain: "Show explanation",
    explanation: "Explanation",
    next: "Next question",
    finish: "Finish quiz",
    saving: "Scoring your answers",
    savingSteps: ["Checking answers…", "Writing a personal tip…"],
    done: "Quiz completed!",
  },
  uk: {
    ready: "Готові перевірити знання?",
    intro: "10 запитань під вашу галузь і навички. Не поспішайте та оберіть найкращу відповідь.",
    language: "Мова тесту",
    start: "Почати тест",
    generating: "Генеруємо ваш тест",
    steps: ["Аналізуємо профіль…", "Підбираємо теми…", "Пишемо запитання…", "Перевіряємо відповіді…"],
    question: (n, t) => `Запитання ${n} з ${t}`,
    explain: "Показати пояснення",
    explanation: "Пояснення",
    next: "Наступне запитання",
    finish: "Завершити тест",
    saving: "Рахуємо результат",
    savingSteps: ["Перевіряємо відповіді…", "Готуємо персональну пораду…"],
    done: "Тест завершено!",
  },
};

const LETTERS = ["A", "B", "C", "D", "E", "F"];

export default function Quiz() {
  const [language, setLanguage] = useState("en");
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [showExplanation, setShowExplanation] = useState(false);
  const t = UI[language] ?? UI.en;

  // remember the last chosen language
  useEffect(() => {
    const saved = localStorage.getItem("quiz-language");
    if (saved && QUIZ_LANGUAGES[saved]) setLanguage(saved);
  }, []);
  const pickLanguage = (code) => {
    setLanguage(code);
    localStorage.setItem("quiz-language", code);
  };

  const { loading: generating, fn: generateQuizFn, data: quizData } = useFetch(generateQuiz);
  const { loading: saving, fn: saveResultFn, data: resultData, setData: setResultData } = useFetch(saveQuizResult);

  useEffect(() => {
    if (quizData) setAnswers(new Array(quizData.length).fill(null));
  }, [quizData]);

  const start = () => {
    setCurrent(0);
    setAnswers([]);
    setShowExplanation(false);
    setResultData(null);
    generateQuizFn(language);
  };

  const finish = async () => {
    const correct = answers.filter((a, i) => a === quizData[i].correctAnswer).length;
    await saveResultFn(quizData, answers, (correct / quizData.length) * 100, language);
  };

  useEffect(() => {
    if (resultData) toast.success(t.done);
  }, [resultData]); // eslint-disable-line react-hooks/exhaustive-deps

  const next = () => {
    if (current < quizData.length - 1) {
      setCurrent((c) => c + 1);
      setShowExplanation(false);
    } else {
      finish();
    }
  };

  if (generating) return <AILoader title={t.generating} steps={t.steps} lines={5} />;
  if (saving) return <AILoader title={t.saving} steps={t.savingSteps} lines={3} />;
  if (resultData) return <QuizResult result={resultData} onStartNew={start} />;

  if (!quizData) {
    return (
      <Card className="glow-border animate-fade-up">
        <CardHeader>
          <CardTitle className="text-2xl">{t.ready}</CardTitle>
          <p className="text-muted-foreground">{t.intro}</p>
        </CardHeader>
        <CardContent>
          <p className="mb-3 flex items-center gap-2 text-sm font-medium">
            <Languages className="h-4 w-4 text-primary" /> {t.language}
          </p>
          <div role="radiogroup" aria-label={t.language} className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {Object.entries(QUIZ_LANGUAGES).map(([code, { label, flag }]) => (
              <button
                key={code}
                role="radio"
                aria-checked={language === code}
                onClick={() => pickLanguage(code)}
                className={cn(
                  "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition-colors",
                  language === code
                    ? "border-primary bg-primary/10 text-foreground"
                    : "border-border/60 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                )}
              >
                <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px]">{flag}</span>
                {label}
              </button>
            ))}
          </div>
        </CardContent>
        <CardFooter>
          <Button size="lg" className="w-full" onClick={start}>
            {t.start} <ArrowRight />
          </Button>
        </CardFooter>
      </Card>
    );
  }

  const question = quizData[current];
  const picked = answers[current];

  return (
    <Card key={current} className="animate-fade-up">
      <CardHeader className="space-y-4">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>{t.question(current + 1, quizData.length)}</span>
          <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px]">
            {QUIZ_LANGUAGES[language].flag}
          </span>
        </div>
        <div className="flex gap-1" aria-hidden>
          {quizData.map((_, i) => (
            <span
              key={i}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-colors duration-300",
                i < current ? "bg-primary" : i === current ? "bg-primary/60" : "bg-muted"
              )}
            />
          ))}
        </div>
        <CardTitle className="text-xl leading-snug md:text-2xl">{question.question}</CardTitle>
      </CardHeader>

      <CardContent className="space-y-2">
        <div role="radiogroup" className="space-y-2">
          {question.options.map((option, i) => {
            const isPicked = picked === option;
            const reveal = showExplanation;
            const isCorrect = option === question.correctAnswer;
            return (
              <button
                key={i}
                role="radio"
                aria-checked={isPicked}
                disabled={reveal}
                onClick={() => setAnswers((a) => a.map((v, idx) => (idx === current ? option : v)))}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl border p-4 text-left transition-colors duration-200",
                  !reveal && (isPicked ? "border-primary bg-primary/10" : "border-border/60 hover:border-primary/40 hover:bg-accent/30"),
                  reveal && isCorrect && "border-success/60 bg-success/10",
                  reveal && isPicked && !isCorrect && "border-destructive/60 bg-destructive/10",
                  reveal && !isPicked && !isCorrect && "border-border/40 opacity-60"
                )}
              >
                <span
                  className={cn(
                    "grid h-8 w-8 shrink-0 place-items-center rounded-lg border font-mono text-sm",
                    isPicked ? "border-primary bg-primary text-primary-foreground" : "border-border"
                  )}
                >
                  {LETTERS[i]}
                </span>
                <span className="flex-1">{option}</span>
                {reveal && isCorrect && <CheckCircle2 className="h-5 w-5 text-success" />}
                {reveal && isPicked && !isCorrect && <XCircle className="h-5 w-5 text-destructive" />}
              </button>
            );
          })}
        </div>

        {showExplanation && (
          <div className="mt-4 flex gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4 animate-fade-up">
            <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="font-medium">{t.explanation}</p>
              <p className="text-sm leading-relaxed text-muted-foreground">{question.explanation}</p>
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
        {!showExplanation ? (
          <Button variant="outline" onClick={() => setShowExplanation(true)} disabled={!picked} className="w-full sm:w-auto">
            <Lightbulb /> {t.explain}
          </Button>
        ) : (
          <span />
        )}
        <Button onClick={next} disabled={!picked || saving} className="w-full sm:w-auto">
          {saving && <Loader2 className="animate-spin" />}
          {current < quizData.length - 1 ? t.next : t.finish}
          <ArrowRight />
        </Button>
      </CardFooter>
    </Card>
  );
}
