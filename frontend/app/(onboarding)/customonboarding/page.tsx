"use client";

import type React from "react";

import { useRouter } from "next/navigation";
import { User, Briefcase, Users } from "lucide-react";

import { addProfile } from "@/app/api/profil/profil";


export default function OnboardingPage() {
  const router = useRouter();

  const handleProfileSelect = async (type: string) => {
    const profil = {
      type: type,
    };
    const data = await addProfile(profil);

    if (data.message == "Success") {
      console.log("user data", data.userData);
      router.push("/profile");
    }

  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 py-12 dark:bg-gray-900">
      <div className="w-full max-w-5xl">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Choose a Profile To Begin With !
          </h1>
          <p className="mt-3 text-gray-600 dark:text-gray-400">
            Select the role that best describes your purpose on our platform
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Porteur de projet */}
          <ProfileCard
            id="porteur"
            title="Porteur de projet"
            icon={<User className="h-20 w-20" />}
            onSelect={() => handleProfileSelect("porteur_de_projet")}
          />

          {/* Investisseur */}
          <ProfileCard
            id="investisseur"
            title="Investisseur"
            icon={<Briefcase className="h-20 w-20" />}
            onSelect={() => handleProfileSelect("investisseur")}
          />

          {/* Mentor */}
          <ProfileCard
            id="mentor"
            title="Mentor"
            icon={<Users className="h-20 w-20" />}
            onSelect={() => handleProfileSelect("mentorat")}
          />
        </div>
      </div>
    </div>
  );
}

interface ProfileCardProps {
  id: string;
  title: string;
  icon: React.ReactNode;
  onSelect: () => void;
}

function ProfileCard({ id, title, icon, onSelect }: ProfileCardProps) {
  return (
    <div className="group relative w-full">
      <input
        type="radio"
        name="profile"
        id={id}
        className="peer hidden"
        onChange={onSelect}
      />
      <label
        htmlFor={id}
        className="flex cursor-pointer flex-col overflow-hidden rounded-xl border-2 border-gray-200 bg-white shadow-md transition-all hover:border-violet-400 hover:shadow-lg peer-checked:border-violet-500 peer-checked:shadow-lg dark:border-gray-700 dark:bg-gray-800 dark:hover:border-violet-500"
      >
        <div className="flex h-48 w-full items-center justify-center overflow-hidden bg-gray-50 dark:bg-gray-700">
          <div className="text-gray-600 transition-transform duration-300 group-hover:scale-110 dark:text-gray-300">
            {icon}
          </div>
        </div>
        <div className="p-6 text-center">
          <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
            {title}
          </h3>
        </div>
      </label>
    </div>
  );
}
