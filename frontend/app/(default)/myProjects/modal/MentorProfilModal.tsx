// components/MentorProfilModal.tsx
"use client";
import { X } from "lucide-react";

export default function MentorProfilModal({
  isOpen,
  onClose,
  mentor,
}: {
  isOpen: boolean;
  onClose: () => void;
  mentor: {
    firstname: string;
    lastname: string;
    email: string;
    profil?: {
      specialite?: string;
      tarifHorraire?: number;
      description?: string;
    };
  };
}) {
  if (!isOpen || !mentor) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 text-white w-full max-w-md rounded-2xl shadow-[0_0_40px_rgba(0,0,0,0.6)] p-6 border border-slate-700 relative animate-fadeIn">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Profile Header */}
        <div className="flex flex-col items-center space-y-3 mb-6">
          <div className="h-20 w-20 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-xl font-semibold text-white shadow-lg">
            {mentor.firstname[0]}
            {mentor.lastname[0]}
          </div>
          <div className="text-center">
            <h2 className="text-2xl font-bold">
              {mentor.firstname} {mentor.lastname}
            </h2>
            <p className="text-sm text-slate-400">{mentor.email}</p>
          </div>
        </div>

        {/* Profile Details */}
        <div className="space-y-4 text-sm px-2">
          <div className="flex justify-between border-b border-slate-700 pb-2">
            <span className="text-slate-400">Speciality</span>
            <span className="font-medium text-white">
              {mentor.profil?.specialite || "N/A"}
            </span>
          </div>
          <div className="flex justify-between border-b border-slate-700 pb-2">
            <span className="text-slate-400">Hourly Rate</span>
            <span className="font-medium text-white">
              {mentor.profil?.tarifHorraire
                ? `${mentor.profil.tarifHorraire}€/h`
                : "N/A"}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block mb-1">About</span>
            <p className="text-slate-300 text-sm leading-relaxed">
              {mentor.profil?.description || "No description provided."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
