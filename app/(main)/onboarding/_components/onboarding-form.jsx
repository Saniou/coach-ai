'use client';

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from '@hookform/resolvers/zod';
import { onboardingSchema } from "@/app/lib/schema";
import { useRouter } from "next/navigation";
import { toast } from "sonner"; // або "react-hot-toast"
import { ArrowRight } from "lucide-react";
import AILoader from "@/components/ai-loader";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import useFetch from "@/hooks/use-fetch";
import { updateUser } from "@/actions/user";

const OnboardingForm = ({ industries }) => {
  const router = useRouter();
  const [selectedIndustry, setSelectedIndustry] = useState(null);

  const {
    loading: updateLoading,
    fn: updateUserFn,
    data: updateResult,
  } = useFetch(updateUser);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(onboardingSchema),
  });

  const watchIndustry = watch("industry");

  const onSubmit = async (values) => {
    try {
      // Форматуємо industry та subIndustry
      const formattedIndustry = values.subIndustry
        ? `${values.industry}-${values.subIndustry.toLowerCase().replace(/ /g, "-")}`
        : values.industry;

      // Форматуємо skills у масив
      const formattedSkills = values.skills
        ? values.skills.split(",").map((skill) => skill.trim()).filter(Boolean)
        : [];

      // Відправляємо дані на сервер
      await updateUserFn({
        ...values,
        industry: formattedIndustry,
        experience: Number(values.experience), // Перетворюємо на число
        skills: formattedSkills,
      });
    } catch (error) {
      toast.error("Failed to update profile. Please try again.");
    }
  };

  // Ефект для перенаправлення після успішного оновлення
  useEffect(() => {
    if (updateResult?.success && !updateLoading) {
      toast.success("Profile completed successfully!");
      router.push("/dashboard");
    }
  }, [updateResult, updateLoading, router]);

  if (updateLoading || updateResult?.success) {
    return (
      <div className="mx-auto max-w-lg">
        <AILoader
          title="Setting up your career profile"
          steps={["Saving your profile…", "Analyzing your industry…", "Collecting salary data…", "Preparing your insights…"]}
          lines={5}
        />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center">
      <Card className='glow-border w-full max-w-lg animate-fade-up'>
        <CardHeader>
          <span className="mb-2 w-fit rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">Step 1 of 1</span>
          <CardTitle className='gradient-title text-4xl'>Complete Your Profile</CardTitle>
          <CardDescription>
            Select your industry to get personalized career insights and recommendations.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            {/* Поле для вибору галузі */}
            <div className='space-y-2'>
              <Label htmlFor='industry'>Industry</Label>
              <Select
                onValueChange={(value) => {
                  setValue('industry', value);
                  setSelectedIndustry(industries.find((ind) => ind.id === value));
                }}
                value={watchIndustry}
              >
                <SelectTrigger id="industry">
                  <SelectValue placeholder="Select your industry" />
                </SelectTrigger>
                <SelectContent>
                  {industries.map((ind) => (
                    <SelectItem value={ind.id} key={ind.id}>
                      {ind.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.industry && (
                <p className="text-sm text-destructive">
                  {errors.industry.message}
                </p>
              )}
            </div>

            {/* Поле для вибору спеціалізації (якщо галузь вибрана) */}
            {watchIndustry && (
              <div className='space-y-2'>
                <Label htmlFor='subIndustry'>Specialization</Label>
                <Select
                  onValueChange={(value) => setValue('subIndustry', value)}
                >
                  <SelectTrigger id="subIndustry">
                    <SelectValue placeholder="Select your specialization" />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedIndustry?.subIndustries.map((ind) => (
                      <SelectItem value={ind} key={ind}>
                        {ind}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.subIndustry && (
                  <p className="text-sm text-destructive">
                    {errors.subIndustry.message}
                  </p>
                )}
              </div>
            )}

            {/* Поле для років досвіду */}
            <div className='space-y-2'>
              <Label htmlFor='experience'>Years of experience</Label>
              <Input
                id='experience'
                type='number'
                min='0'
                max='50'
                placeholder='Enter years of experience'
                {...register('experience')}
              />
              {errors.experience && (
                <p className="text-sm text-destructive">
                  {errors.experience.message}
                </p>
              )}
            </div>

            {/* Поле для навичок */}
            <div className='space-y-2'>
              <Label htmlFor='skills'>Your skills</Label>
              <Input
                id='skills'
                placeholder='e.g., JavaScript, Python, Data Analytics'
                {...register('skills')}
              />
              <p className="text-sm text-muted-foreground">
                Separate multiple skills with commas
              </p>
              {errors.skills && (
                <p className="text-sm text-destructive">
                  {errors.skills.message}
                </p>
              )}
            </div>

            {/* Поле для біографії */}
            <div className='space-y-2'>
              <Label htmlFor='bio'>Professional Bio</Label>
              <Textarea
                id='bio'
                className='h-32'
                placeholder='Tell us about your professional background...'
                {...register('bio')}
              />
              {errors.bio && (
                <p className="text-sm text-destructive">
                  {errors.bio.message}
                </p>
              )}
            </div>

            {/* Кнопка для відправки форми */}
            <Button type='submit' size='lg' className='w-full' disabled={updateLoading}>
              Complete profile <ArrowRight />
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default OnboardingForm;