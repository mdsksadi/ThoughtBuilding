import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProfileForm } from "@/components/dashboard/profile-form";

export const dynamic = "force-dynamic";

export default async function ProfileSettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/sign-in?callbackUrl=/dashboard/profile");
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, include: { profile: true } }).catch(() => null);
  if (!user) redirect("/auth/sign-in?callbackUrl=/dashboard/profile");

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <ProfileForm
        initial={{
          name: user.name || "",
          email: user.email || "",
          username: user.profile?.username || "",
          displayName: user.profile?.displayName || "",
          penName: user.profile?.penName || "",
          bio: user.profile?.bio || "",
          profession: user.profile?.profession || "",
          country: user.profile?.country || "",
          websiteUrl: user.profile?.websiteUrl || "",
          twitterUrl: user.profile?.twitterUrl || "",
          linkedinUrl: user.profile?.linkedinUrl || "",
          githubUrl: user.profile?.githubUrl || "",
          image: user.image || "",
          coverImage: user.profile?.coverImage || "",
          isPublic: user.profile?.isPublic ?? true,
          showEmail: user.profile?.showEmail ?? false,
        }}
      />
    </main>
  );
}
