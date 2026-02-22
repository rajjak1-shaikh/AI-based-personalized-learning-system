import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { StudentProfile } from "@/models/StudentProfile";
import ProfileSummary from "./_components/ProfileSummary";
import ProfileForm from "./_components/ProfileForm";

export default async function Page() {
  const cUser = await currentUser();
  if (!cUser) redirect("/");

  await connectDB();

  let user = await User.findOne({ clerkId: cUser.id });

  if (!user) {
    user = await User.create({
      clerkId: cUser.id,
      email: cUser.emailAddresses[0]?.emailAddress,
      firstName: cUser.firstName,
      lastName: cUser.lastName,
    });
  }

  const studentProfile = await StudentProfile.findOne({
    userId: user._id,
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="max-w-4xl mx-auto py-8 px-4">
        <ProfileSummary
          user={JSON.parse(JSON.stringify(user))}
          studentProfile={JSON.parse(JSON.stringify(studentProfile))}
        />
        <ProfileForm
          user={JSON.parse(JSON.stringify(user))}
          studentProfile={JSON.parse(JSON.stringify(studentProfile))}
        />
      </div>
    </div>
  );
}
