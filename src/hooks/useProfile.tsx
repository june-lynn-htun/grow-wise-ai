import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

export interface ProfileData {
  display_name: string;
  farm_location: string;
  farm_size: string;
  phone: string;
  primary_crops: string[];
}

export const useProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<ProfileData>({
    display_name: "",
    farm_location: "",
    farm_size: "",
    phone: "",
    primary_crops: [],
  });
  const [loading, setLoading] = useState(false);

  const fetchProfile = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (data && !error) {
        setProfile({
          display_name: data.display_name || "",
          farm_location: data.farm_location || "",
          farm_size: data.farm_size || "",
          phone: data.phone || "",
          primary_crops: data.primary_crops || [],
        });
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const updateProfile = async (newData: Partial<ProfileData>) => {
    if (!user) return { error: new Error("No user logged in") };

    setLoading(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update(newData)
        .eq("user_id", user.id);

      if (!error) {
        setProfile((prev) => ({ ...prev, ...newData }));
      }
      return { error };
    } catch (err) {
      console.error("Error updating profile:", err);
      return { error: err };
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return { profile, loading, updateProfile, refreshProfile: fetchProfile };
};
