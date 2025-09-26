"use client";
import { useState, useEffect } from "react";

import type React from "react";
import { addProfile, getProfils, editProfile } from "@/app/api/profil/profil";
import {
  PlusCircle,
  CheckCircle,
  AlertCircle,
  Edit,
  Save,
  X,
  Rocket,
  Calendar,
  Globe,
  FileText,
  ChevronRight,
  Zap,
  Shield,
  Award,
} from "lucide-react";

// Profile type definition based on the Mongoose schema
type ProfileType = "mentorat" | "investisseur" | "porteur_de_projet";

interface Profile {
  _id?: string;
  type: ProfileType;
  description?: string;

  // Investisseur
  secteursPreferes?: string[];
  montantMinInvestissement?: number;

  // Porteur de projet
  domaineProjet?: string;
  niveauExperience?: string;

  // Mentor
  specialite?: string;
  tarifHorraire?: number;

  userId?: string;
}

export default function Profile() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProfile, setEditingProfile] = useState<string | null>(null);
  const [formData, setFormData] = useState<Profile>({
    type: "mentorat",
    description: "",

    secteursPreferes: [],
    montantMinInvestissement: undefined,

    domaineProjet: "",
    niveauExperience: "",

    specialite: "",
    tarifHorraire: undefined,
  });

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [hoverCard, setHoverCard] = useState<string | null>(null);

  // Profile types and their display names
  const profileTypes: {
    type: ProfileType;
    label: string;
    icon: React.ReactNode;
    description: string;
  }[] = [
    {
      type: "mentorat",
      label: "Mentor",
      icon: <Shield className="h-6 w-6" />,
      description: "Guide others with your expertise and experience",
    },
    {
      type: "investisseur",
      label: "Investor",
      icon: <Zap className="h-6 w-6" />,
      description: "Support promising projects with financial backing",
    },
    {
      type: "porteur_de_projet",
      label: "Project Owner",
      icon: <Rocket className="h-6 w-6" />,
      description: "Showcase your innovative ideas and ventures",
    },
  ];

  // Fetch profiles on component mount
  useEffect(() => {
    async function fetchProfiles() {
      try {
        const data = await getProfils();
        if (data.message == "Success") {
          setProfiles(data.profils || []);
        }
      } catch (err) {
        console.error("Error fetching profiles:", err);
        setError("Failed to load profiles. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchProfiles();
  }, []);

  // Check if a profile type already exists
  const hasProfileType = (type: ProfileType) => {
    return profiles.some((profile) => profile.type === type);
  };

  // Calculate completion percentage for a profile
  const getCompletionPercentage = (profile: Profile) => {
    let requiredFields: (keyof Profile)[] = [];

    switch (profile.type) {
      case "investisseur":
        requiredFields = [
          "description",
          "secteursPreferes",
          "montantMinInvestissement",
        ];
        break;
      case "porteur_de_projet":
        requiredFields = ["description", "domaineProjet", "niveauExperience"];
        break;
      case "mentorat":
        requiredFields = ["description", "specialite", "tarifHorraire"];
        break;
    }

    const filledFields = requiredFields.filter((field) => {
      const value = profile[field];
      if (Array.isArray(value)) return value.length > 0;
      return value !== undefined && value !== null && value !== "";
    });

    return Math.round((filledFields.length / requiredFields.length) * 100);
  };

  // Handle form input changes
  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Start editing a profile
  const startEditing = (profile: Profile) => {
    setEditingProfile(profile._id || null);
    setFormData(profile);
  };

  // Create a new profile
  const createNewProfile = async (type: ProfileType) => {
    if (hasProfileType(type)) {
      setError(
        `You already have a ${type} profile. You can only have one profile per type.`
      );
      setTimeout(() => setError(null), 3000);
      return;
    }

    try {
      setLoading(true);
      const newProfile = {
        type,
        description: "",
        domaine: "",
        disponibilite: "",
      };

      const data = await addProfile(newProfile);

      if (data.message == "Success") {
        setProfiles((prev) => [...prev, data.profil]);
        setSuccess(`${type} profile created successfully!`);
        setTimeout(() => setSuccess(null), 3000);
        startEditing(data.profil);
      }
    } catch (err) {
      console.error("Error creating profile:", err);
      setError("Failed to create profile. Please try again.");
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // Save profile changes
  const saveProfile = async (profileId: string) => {
    try {
      setLoading(true);
      // In a real app, you would have an updateProfile API call
      // For now, we'll simulate it by updating the local state
      const data = await editProfile(profileId, formData);
      if (data.message == "Success") {
        setProfiles((prev) =>
          prev.map((p) => (p._id === profileId ? data.profil : p))
        );
      }

      setEditingProfile(null);
      setSuccess("Profile updated successfully!");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error("Error updating profile:", err);
      setError("Failed to update profile. Please try again.");
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // Get profile color scheme
  const getProfileColors = (type: ProfileType) => {
    switch (type) {
      case "mentorat":
        return {
          primary: "from-purple-600 to-indigo-800",
          secondary: "bg-purple-900/20",
          accent: "bg-purple-500",
          text: "text-purple-400",
          border: "border-purple-800",
          hover: "hover:bg-purple-800/30",
          progress: "bg-purple-500",
        };
      case "investisseur":
        return {
          primary: "from-emerald-600 to-teal-800",
          secondary: "bg-emerald-900/20",
          accent: "bg-emerald-500",
          text: "text-emerald-400",
          border: "border-emerald-800",
          hover: "hover:bg-emerald-800/30",
          progress: "bg-emerald-500",
        };
      case "porteur_de_projet":
        return {
          primary: "from-amber-600 to-orange-800",
          secondary: "bg-amber-900/20",
          accent: "bg-amber-500",
          text: "text-amber-400",
          border: "border-amber-800",
          hover: "hover:bg-amber-800/30",
          progress: "bg-amber-500",
        };
    }
  };

  // Render profile card
  const renderProfileCard = (profile: Profile) => {
    const completionPercentage = getCompletionPercentage(profile);
    const isComplete = completionPercentage === 100;
    const isEditing = editingProfile === profile._id;
    const profileTypeInfo = profileTypes.find((p) => p.type === profile.type);
    const colors = getProfileColors(profile.type);
    const isHovered = hoverCard === profile._id;

    return (
      <div
        key={profile._id}
        className={`relative overflow-hidden bg-gray-900 rounded-2xl shadow-xl transition-all duration-300 ${
          isEditing ? "ring-2 ring-primary" : ""
        }`}
        onMouseEnter={() => setHoverCard(profile._id)}
        onMouseLeave={() => setHoverCard(null)}
      >
        {/* Animated background gradient */}
        <div
          className={`absolute inset-0 bg-gradient-to-br ${
            colors.primary
          } opacity-20 transition-opacity duration-500 ${
            isHovered ? "opacity-30" : "opacity-20"
          }`}
        ></div>

        {/* Glowing accent line */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gray-800">
          <div
            className={`h-full ${colors.progress} transition-all duration-700 ease-out`}
            style={{ width: `${completionPercentage}%` }}
          ></div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-4 right-4 w-20 h-20 rounded-full bg-gradient-to-br from-gray-800 to-gray-900 opacity-30 blur-xl"></div>
        <div className="absolute bottom-4 left-4 w-16 h-16 rounded-full bg-gradient-to-br from-gray-800 to-gray-900 opacity-30 blur-xl"></div>

        <div className="relative p-6 z-10">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <div
                className={`flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br ${colors.primary}`}
              >
                {profileTypeInfo?.icon}
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white capitalize">
                  {profileTypeInfo?.label}
                </h3>
                <p className={`text-xs ${colors.text}`}>
                  {profileTypeInfo?.description}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isComplete ? (
                <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-gray-800/80 border border-green-800">
                  <CheckCircle className="text-green-500 h-4 w-4" />
                  <span className="text-xs font-medium text-green-400">
                    Complete
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-gray-800/80 border border-amber-800">
                  <span className="text-xs font-medium text-amber-400">
                    {completionPercentage}%
                  </span>
                </div>
              )}
              {!isEditing && (
                <button
                  onClick={() => startEditing(profile)}
                  className="p-2 rounded-full bg-gray-800/50 hover:bg-gray-700/50 border border-gray-700"
                >
                  <Edit className="h-4 w-4 text-gray-300" />
                </button>
              )}
            </div>
          </div>

          {isEditing ? (
            <div className="space-y-4 animate-fadeIn">
              {formData.type === "investisseur" && (
                <>
                  <div>
                    <label
                      className={`flex items-center gap-2 text-sm font-medium ${colors.text} mb-1`}
                    >
                      <Globe className="h-4 w-4" /> Secteurs préférés
                    </label>
                    <input
                      type="text"
                      name="secteursPreferes"
                      value={formData.secteursPreferes?.join(", ") || ""}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          secteursPreferes: e.target.value
                            .split(",")
                            .map((s) => s.trim()),
                        }))
                      }
                      className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-white"
                      placeholder="Ex: Tech, Santé, Énergie"
                    />
                  </div>
                  <div>
                    <label
                      className={`flex items-center gap-2 text-sm font-medium ${colors.text} mb-1`}
                    >
                      <FileText className="h-4 w-4" /> Montant Minimum
                      d'Investissement
                    </label>
                    <input
                      type="number"
                      name="montantMinInvestissement"
                      value={formData.montantMinInvestissement || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-white"
                      placeholder="Ex: 10000"
                    />
                  </div>
                  <div>
                    <label
                      className={`flex items-center gap-2 text-sm font-medium ${colors.text} mb-1`}
                    >
                      <FileText className="h-4 w-4" /> Description
                    </label>
                    <textarea
                      name="description"
                      value={formData.description || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-white"
                      placeholder="enter description ..."
                    />
                  </div>
                </>
              )}

              {formData.type === "porteur_de_projet" && (
                <>
                  <div>
                    <label
                      className={`flex items-center gap-2 text-sm font-medium ${colors.text} mb-1`}
                    >
                      <Globe className="h-4 w-4" /> Domaine du projet
                    </label>
                    <input
                      type="text"
                      name="domaineProjet"
                      value={formData.domaineProjet || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-white"
                      placeholder="Ex: Éducation, FinTech"
                    />
                  </div>
                  <div>
                    <label
                      className={`flex items-center gap-2 text-sm font-medium ${colors.text} mb-1`}
                    >
                      <FileText className="h-4 w-4" /> Niveau d’expérience
                    </label>
                    <input
                      type="text"
                      name="niveauExperience"
                      value={formData.niveauExperience || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-white"
                      placeholder="Débutant, Intermédiaire, Expert"
                    />
                  </div>
                  <div>
                    <label
                      className={`flex items-center gap-2 text-sm font-medium ${colors.text} mb-1`}
                    >
                      <FileText className="h-4 w-4" /> Description
                    </label>
                    <textarea
                      name="description"
                      value={formData.description || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-white"
                      placeholder="enter description ..."
                    />
                  </div>
                </>
              )}

              {formData.type === "mentorat" && (
                <>
                  <div>
                    <label
                      className={`flex items-center gap-2 text-sm font-medium ${colors.text} mb-1`}
                    >
                      <Globe className="h-4 w-4" /> Spécialité
                    </label>
                    <input
                      type="text"
                      name="specialite"
                      value={formData.specialite || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-white"
                      placeholder="Ex: Marketing, IA"
                    />
                  </div>
                  <div>
                    <label
                      className={`flex items-center gap-2 text-sm font-medium ${colors.text} mb-1`}
                    >
                      <FileText className="h-4 w-4" /> Tarif horaire (€)
                    </label>
                    <input
                      type="number"
                      name="tarifHorraire"
                      value={formData.tarifHorraire || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-white"
                      placeholder="Ex: 50"
                    />
                  </div>
                  <div>
                    <label
                      className={`flex items-center gap-2 text-sm font-medium ${colors.text} mb-1`}
                    >
                      <FileText className="h-4 w-4" /> Description
                    </label>
                    <textarea
                      name="description"
                      value={formData.description || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-white"
                      placeholder="enter description ..."
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setEditingProfile(null)}
                  className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-800 rounded-xl mr-2 hover:bg-gray-700 flex items-center gap-1 border border-gray-700"
                >
                  <X className="h-4 w-4" />
                  Cancel
                </button>
                <button
                  onClick={() => saveProfile(profile._id!)}
                  className={`px-4 py-2 text-sm font-medium text-white bg-gradient-to-r ${colors.primary} rounded-xl flex items-center gap-1 hover:opacity-90`}
                >
                  <Save className="h-4 w-4" />
                  Save
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {profile.type === "investisseur" && (
                <>
                  <div
                    className={`p-4 rounded-xl ${colors.secondary} border ${colors.border} group transition-all duration-300 ${colors.hover}`}
                  >
                    <h4
                      className={`flex items-center gap-2 text-sm font-medium ${colors.text} mb-1`}
                    >
                      <Globe className="h-4 w-4" /> Secteurs préférés
                    </h4>
                    <p className="text-gray-300">
                      {profile.secteursPreferes?.length
                        ? profile.secteursPreferes.join(", ")
                        : "Not specified"}
                    </p>
                  </div>
                  <div
                    className={`p-4 rounded-xl ${colors.secondary} border ${colors.border} group transition-all duration-300 ${colors.hover}`}
                  >
                    <h4
                      className={`flex items-center gap-2 text-sm font-medium ${colors.text} mb-1`}
                    >
                      <FileText className="h-4 w-4" /> Montant Minimum
                      d'Investissement
                    </h4>
                    <p className="text-gray-300">
                      {profile.montantMinInvestissement
                        ? `${profile.montantMinInvestissement} €`
                        : "Not specified"}
                    </p>
                  </div>
                  <div
                    className={`p-4 rounded-xl ${colors.secondary} border ${colors.border} group transition-all duration-300 ${colors.hover}`}
                  >
                    <h4
                      className={`flex items-center gap-2 text-sm font-medium ${colors.text} mb-1`}
                    >
                      <FileText className="h-4 w-4" /> Description
                    </h4>
                    <p className="text-gray-300">
                      {profile.description || "Not specified"}
                    </p>
                  </div>
                </>
              )}

              {profile.type === "porteur_de_projet" && (
                <>
                  <div
                    className={`p-4 rounded-xl ${colors.secondary} border ${colors.border} group transition-all duration-300 ${colors.hover}`}
                  >
                    <h4
                      className={`flex items-center gap-2 text-sm font-medium ${colors.text} mb-1`}
                    >
                      <Globe className="h-4 w-4" /> Domaine du projet
                    </h4>
                    <p className="text-gray-300">
                      {profile.domaineProjet || "Not specified"}
                    </p>
                  </div>
                  <div
                    className={`p-4 rounded-xl ${colors.secondary} border ${colors.border} group transition-all duration-300 ${colors.hover}`}
                  >
                    <h4
                      className={`flex items-center gap-2 text-sm font-medium ${colors.text} mb-1`}
                    >
                      <FileText className="h-4 w-4" /> Niveau d’expérience
                    </h4>
                    <p className="text-gray-300">
                      {profile.niveauExperience || "Not specified"}
                    </p>
                  </div>
                  <div
                    className={`p-4 rounded-xl ${colors.secondary} border ${colors.border} group transition-all duration-300 ${colors.hover}`}
                  >
                    <h4
                      className={`flex items-center gap-2 text-sm font-medium ${colors.text} mb-1`}
                    >
                      <FileText className="h-4 w-4" /> Description
                    </h4>
                    <p className="text-gray-300">
                      {profile.description || "Not specified"}
                    </p>
                  </div>
                </>
              )}

              {profile.type === "mentorat" && (
                <>
                  <div
                    className={`p-4 rounded-xl ${colors.secondary} border ${colors.border} group transition-all duration-300 ${colors.hover}`}
                  >
                    <h4
                      className={`flex items-center gap-2 text-sm font-medium ${colors.text} mb-1`}
                    >
                      <Globe className="h-4 w-4" /> Spécialité
                    </h4>
                    <p className="text-gray-300">
                      {profile.specialite || "Not specified"}
                    </p>
                  </div>
                  <div
                    className={`p-4 rounded-xl ${colors.secondary} border ${colors.border} group transition-all duration-300 ${colors.hover}`}
                  >
                    <h4
                      className={`flex items-center gap-2 text-sm font-medium ${colors.text} mb-1`}
                    >
                      <FileText className="h-4 w-4" /> Tarif horaire
                    </h4>
                    <p className="text-gray-300">
                      {profile.tarifHorraire
                        ? `${profile.tarifHorraire} €`
                        : "Not specified"}
                    </p>
                  </div>
                  <div
                    className={`p-4 rounded-xl ${colors.secondary} border ${colors.border} group transition-all duration-300 ${colors.hover}`}
                  >
                    <h4
                      className={`flex items-center gap-2 text-sm font-medium ${colors.text} mb-1`}
                    >
                      <FileText className="h-4 w-4" /> Description
                    </h4>
                    <p className="text-gray-300">
                      {profile.description || "Not specified"}
                    </p>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  // Render "Add Profile" card
  const renderAddProfileCard = (type: ProfileType) => {
    const profileTypeInfo = profileTypes.find((p) => p.type === type);
    const colors = getProfileColors(type);
    const isHovered = hoverCard === `add-${type}`;

    return (
      <div
        key={`add-${type}`}
        className="relative overflow-hidden bg-gray-900 border-2 border-dashed border-gray-700 rounded-2xl cursor-pointer transition-all duration-300 group"
        onClick={() => createNewProfile(type)}
        onMouseEnter={() => setHoverCard(`add-${type}`)}
        onMouseLeave={() => setHoverCard(null)}
      >
        {/* Animated background gradient */}
        <div
          className={`absolute inset-0 bg-gradient-to-br ${colors.primary} opacity-0 transition-opacity duration-500 group-hover:opacity-20`}
        ></div>

        {/* Decorative elements */}
        <div className="absolute top-4 right-4 w-20 h-20 rounded-full bg-gradient-to-br from-gray-800 to-gray-900 opacity-30 blur-xl"></div>
        <div className="absolute bottom-4 left-4 w-16 h-16 rounded-full bg-gradient-to-br from-gray-800 to-gray-900 opacity-30 blur-xl"></div>

        <div className="relative p-8 flex flex-col items-center justify-center text-center h-full min-h-[300px] z-10">
          <div
            className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 bg-gradient-to-br ${
              colors.primary
            } transition-transform duration-500 ${
              isHovered ? "scale-110" : "scale-100"
            }`}
          >
            {profileTypeInfo?.icon}
          </div>
          <h3
            className={`text-2xl font-semibold mb-2 text-white group-hover:${colors.text} transition-colors duration-300`}
          >
            Add {profileTypeInfo?.label} Profile
          </h3>
          <p className="text-gray-400 mb-6 max-w-xs">
            {profileTypeInfo?.description}
          </p>

          <div
            className={`p-3 rounded-full ${colors.secondary} border ${colors.border} transition-all duration-300 group-hover:scale-110`}
          >
            <PlusCircle className={`h-8 w-8 ${colors.text}`} />
          </div>

          <div
            className={`absolute bottom-6 right-6 flex items-center gap-1 text-sm ${colors.text} opacity-0 transform translate-x-4 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0`}
          >
            <span>Get started</span>
            <ChevronRight className="h-4 w-4" />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10  min-h-screen">
      <div className="mb-8 relative">
        <div className="absolute -top-10 -left-10 w-40 h-40 rounded-full bg-primary/10 blur-3xl opacity-30"></div>
        <div className="absolute -bottom-10 -right-10 w-40 h-40 rounded-full bg-primary/10 blur-3xl opacity-30"></div>

        <div className="relative">
          <h1 className="text-4xl font-bold text-white flex items-center gap-3">
            <span className="bg-gray-800 p-3 rounded-lg">
              <Award className="h-8 w-8 text-primary" />
            </span>
            Your Profiles
          </h1>
          <p className="mt-2 text-gray-400 text-lg">
            Manage your different profiles to showcase your expertise and
            availability.
          </p>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="mb-6 p-4 bg-red-900/30 border-l-4 border-red-500 rounded-xl animate-slideIn">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
            <p className="text-red-300">{error}</p>
          </div>
        </div>
      )}

      {success && (
        <div className="mb-6 p-4 bg-green-900/30 border-l-4 border-green-500 rounded-xl animate-slideIn">
          <div className="flex items-center">
            <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
            <p className="text-green-300">{success}</p>
          </div>
        </div>
      )}

      {loading && profiles.length === 0 ? (
        <div className="flex justify-center items-center h-64">
          <div className="relative w-20 h-20">
            <div className="absolute top-0 left-0 w-full h-full border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <div className="absolute top-2 left-2 w-16 h-16 border-4 border-primary/30 border-t-transparent rounded-full animate-spin-slow"></div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Existing profiles */}
          {profiles.map((profile) => renderProfileCard(profile))}

          {/* Add profile cards for missing types */}
          {profileTypes
            .filter(({ type }) => !hasProfileType(type))
            .map(({ type }) => renderAddProfileCard(type))}
        </div>
      )}
    </div>
  );
}
