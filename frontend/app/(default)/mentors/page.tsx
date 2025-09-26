"use client";

import { useEffect, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  Users,
  Clock,
  Briefcase,
} from "lucide-react";
import { getAllMentors } from "@/app/api/profil/profil";
import { Toaster } from "sonner";
import MentorModal from "./modal/ModalMentor";
import { useAuthStore } from "@/stores/authStore";
// const currentUserId =
//   typeof window !== "undefined"
//     ? JSON.parse(localStorage.getItem("auth-storage") || "{}")?.state?.user
//         ?.user
//     : null;

export default function DiscoverMentors() {
  const [mentors, setMentors] = useState([]);
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortKey, setSortKey] = useState("latest");
  const [specialtyFilter, setSpecialtyFilter] = useState("all");

  const { user } = useAuthStore();

  const currentUserId = user?.user;

  console.log("from hook", user);

  const fetchMentors = async () => {
    try {
      const res = await getAllMentors();
      if (res.message === "Success") {
        setMentors(res.mentors || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMentors();
  }, []);

  // Extract unique specialties for filter dropdown
  const specialties = [
    "all",
    ...new Set(mentors.map((mentor) => mentor.specialite).filter(Boolean)),
  ];

  const MentorCard = ({ mentor }) => {
    const user = mentor.userId || {};

    return (
      <div className="col-span-full sm:col-span-6 xl:col-span-3 bg-white dark:bg-gray-800 shadow-[0_0_30px_rgba(0,0,0,0.4)] rounded-xl overflow-hidden">
        <div className="flex flex-col h-full">
          {/* Profile section */}
          <div className="relative bg-gradient-to-r from-purple-500 to-indigo-600 h-48 flex items-center justify-center">
            {/* Status Widget */}
            <div className="absolute top-3 left-3 flex flex-col items-start gap-2">
              <span className="px-2 py-1 text-xs font-semibold rounded-full bg-cyan-400 text-gray-900">
                Mentor
              </span>
              <span className="px-2 py-1 text-xs font-semibold rounded-full bg-indigo-500/20 text-indigo-100">
                {mentor.specialite || "General"}
              </span>
            </div>

            {/* Favorite button */}
            <button className="absolute top-0 right-0 mt-4 mr-4">
              <div className="text-gray-100 bg-gray-900/60 rounded-full">
                <span className="sr-only">Favorite</span>
                <svg className="h-8 w-8 fill-current" viewBox="0 0 32 32">
                  <path d="M22.682 11.318A4.485 4.485 0 0019.5 10a4.377 4.377 0 00-3.5 1.707A4.383 4.383 0 0012.5 10a4.5 4.5 0 00-3.182 7.682L16 24l6.682-6.318a4.5 4.5 0 000-6.364zm-1.4 4.933L16 21.247l-5.285-5A2.5 2.5 0 0112.5 12c1.437 0 2.312.681 3.5 2.625C17.187 12.681 18.062 12 19.5 12a2.5 2.5 0 011.785 4.251h-.003z" />
                </svg>
              </div>
            </button>

            {/* Profile Image */}
            <div className="w-24 h-24 rounded-full border-4 border-white dark:border-gray-800 overflow-hidden bg-gray-200">
              {user.profileImage ? (
                <img
                  src={user.profileImage || "/placeholder.svg"}
                  alt={user.firstname || "Mentor"}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Users className="w-full h-full p-4 text-gray-400" />
              )}
            </div>
          </div>

          {/* Card Content */}
          <div className="grow flex flex-col p-5">
            <div className="grow">
              <header className="mb-4 text-center">
                <h3 className="text-lg text-gray-800 dark:text-gray-100 font-semibold mb-1">
                  {user.firstname || "Anonymous Mentor"}
                  {user.lastname || "Anonymous Mentor"}
                </h3>

                <div className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                  {mentor.specialite && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200">
                      {mentor.specialite}
                    </span>
                  )}
                </div>
              </header>

              <div className="mb-5 space-y-3">
                <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-3">
                  {mentor.description || "No description provided."}
                </p>

                <div className="flex items-center text-sm text-gray-700 dark:text-gray-300">
                  <Clock className="w-4 h-4 mr-2 text-indigo-500" />
                  <span className="font-semibold">
                    ${mentor.tarifHorraire || 0}
                  </span>
                  <span className="ml-1">/ hour</span>
                </div>

                <div className="flex items-center text-sm text-gray-700 dark:text-gray-300">
                  <Briefcase className="w-4 h-4 mr-2 text-indigo-500" />
                  <span>{user.experience || "Experience not specified"}</span>
                </div>
              </div>
            </div>

            <div>
              <button
                onClick={() => {
                  setSelectedMentor(mentor);
                  setIsModalOpen(true);
                }}
                disabled={mentor.userId?._id === currentUserId}
                className={`btn-sm w-full flex items-center justify-center rounded-md py-2 transition-all duration-200 ${
                  mentor.userId?._id === currentUserId
                    ? "bg-gray-400 text-gray-200 cursor-not-allowed"
                    : "bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700"
                }`}
              >
                Book Session
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <Toaster richColors position="top-right" duration={3000} />

      <div className="relative z-10 px-6 pt-10 pb-6">
        <div className="w-full backdrop-blur-xl bg-gradient-to-r from-slate-800/60 to-slate-900/60 border border-slate-700 shadow-[0_0_30px_rgba(0,0,0,0.4)] rounded-2xl p-6 md:p-8 transition-all duration-300">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            {/* Title & Description */}
            <div className="space-y-1">
              <h2 className="text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-cyan-400 to-indigo-400 drop-shadow">
                🧠 Discover Mentors
              </h2>
              <p className="text-sm text-slate-400">
                Connect with experienced professionals to guide your journey.
              </p>
            </div>

            {/* Search and Sort Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full md:w-auto">
              {/* Search Bar */}
              <div className="relative w-full sm:w-64">
                <Search className="absolute top-2.5 left-3 text-slate-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search mentors..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 text-sm rounded-md bg-slate-800 text-white border border-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 shadow-inner"
                />
              </div>

              {/* Specialty Filter */}
              <div className="relative w-full sm:w-48">
                <select
                  value={specialtyFilter}
                  onChange={(e) => setSpecialtyFilter(e.target.value)}
                  className="w-full px-10 py-2 text-sm rounded-md bg-slate-800 text-white border border-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-purple-500 shadow-inner"
                >
                  {specialties.map((specialty) => (
                    <option key={specialty} value={specialty}>
                      {specialty === "all" ? "All Specialties" : specialty}
                    </option>
                  ))}
                </select>
                <Briefcase className="absolute top-2.5 left-3 w-4 h-4 text-slate-400 pointer-events-none" />
                <svg
                  className="absolute right-3 top-3 w-2 h-2 text-slate-400 pointer-events-none"
                  viewBox="0 0 10 6"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M1 1L5 5L9 1"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                </svg>
              </div>

              {/* Sort Dropdown */}
              <div className="relative w-full sm:w-48">
                <select
                  value={sortKey}
                  onChange={(e) => setSortKey(e.target.value)}
                  className="w-full px-10 py-2 text-sm rounded-md bg-slate-800 text-white border border-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-purple-500 shadow-inner"
                >
                  <option value="latest">Latest</option>
                  <option value="price_low">Price: Low to High</option>
                  <option value="price_high">Price: High to Low</option>
                  <option value="name">Name</option>
                </select>
                <SlidersHorizontal className="absolute top-2.5 left-3 w-4 h-4 text-slate-400 pointer-events-none" />
                <svg
                  className="absolute right-3 top-3 w-2 h-2 text-slate-400 pointer-events-none"
                  viewBox="0 0 10 6"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M1 1L5 5L9 1"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6 p-8">
        {mentors
          .filter(
            (mentor) =>
              // Filter by search term
              (mentor.userId?.name
                ?.toLowerCase()
                .includes(searchTerm.toLowerCase()) ||
                mentor.description
                  ?.toLowerCase()
                  .includes(searchTerm.toLowerCase()) ||
                mentor.specialite
                  ?.toLowerCase()
                  .includes(searchTerm.toLowerCase())) &&
              // Filter by specialty
              (specialtyFilter === "all" ||
                mentor.specialite === specialtyFilter)
          )
          .sort((a, b) => {
            switch (sortKey) {
              case "price_low":
                return (a.tarifHorraire || 0) - (b.tarifHorraire || 0);
              case "price_high":
                return (b.tarifHorraire || 0) - (a.tarifHorraire || 0);
              case "name":
                return (a.userId?.name || "").localeCompare(
                  b.userId?.name || ""
                );
              default:
                return 0; // No sort (default order)
            }
          })
          .map((mentor) => (
            <MentorCard key={mentor._id} mentor={mentor} />
          ))}
      </div>

      {mentors.length === 0 && (
        <div className="flex flex-col items-center justify-center p-12 text-center">
          <Users className="w-16 h-16 text-slate-400 mb-4" />
          <h3 className="text-xl font-semibold text-slate-200 mb-2">
            No mentors found
          </h3>
          <p className="text-slate-400 max-w-md">
            There are no mentors available at the moment or your search criteria
            didn't match any results.
          </p>
        </div>
      )}

      {/* Mentor Modal Component */}
      {selectedMentor && (
        <MentorModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          mentor={selectedMentor}
        />
      )}
    </>
  );
}
