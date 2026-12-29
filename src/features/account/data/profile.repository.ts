import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

import { BUDGET_DEFAULT, type Profile } from "../profile";

/** Data-access boundary for the signed-in student's profile. */
export interface ProfileRepository {
  /** null when the student has no saved profile yet. */
  getProfile(userId: string): Promise<Profile | null>;
  saveProfile(userId: string, profile: Profile): Promise<void>;
}

export const profileRepository: ProfileRepository = {
  async getProfile(userId) {
    const { data, error } = await supabase
      .from("profiles")
      .select(
        "full_name, campus_zone, drop_point, diet, cuisine_tags, weekly_budget, setup_completed",
      )
      .eq("id", userId)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return {
      fullName: data.full_name,
      campusZone: data.campus_zone,
      dropPoint: data.drop_point,
      diet: data.diet,
      cuisineTags: data.cuisine_tags,
      weeklyBudget: data.weekly_budget ?? BUDGET_DEFAULT,
      setupCompleted: data.setup_completed,
    };
  },
  async saveProfile(userId, profile) {
    const { error } = await supabase.from("profiles").upsert({
      id: userId,
      full_name: profile.fullName,
      campus_zone: profile.campusZone,
      drop_point: profile.dropPoint,
      diet: profile.diet,
      cuisine_tags: profile.cuisineTags,
      weekly_budget: profile.weeklyBudget,
      setup_completed: profile.setupCompleted,
      updated_at: new Date().toISOString(),
    });
    if (error) throw error;
  },
};

export const profileQueryOptions = (userId: string) =>
  queryOptions({
    queryKey: ["profile", userId],
    queryFn: () => profileRepository.getProfile(userId),
    staleTime: 60_000,
  });
