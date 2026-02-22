"use server";

// switched from Supabase to MongoDB
import { createClient } from "@/utils/mongodb";

interface StudentProfileData {
  grade_level: string;
  gender: string;
  language: string;
  userId: string;
}

export const handleCreateProfileAction = async (
  profileData: StudentProfileData
) => {
  "use server";
  try {
    const db = await createClient();
    const collection = db.collection("student_profile");
    const result = await collection.insertOne({
      grade_level: profileData.grade_level,
      gender: profileData.gender,
      language: profileData.language,
      user_id: profileData.userId,
    });
    if (result.insertedId) {
      return { success: true };
    } else {
      console.error("Error creating student profile: no ID returned");
      return { error: "Failed to create profile" };
    }
  } catch (error) {
    console.error("Error creating student profile:", error);
    // Handle error (maybe show a toast notification)
    return { error: "Internal server error" };
  }
};
