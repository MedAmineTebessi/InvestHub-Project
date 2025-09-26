"use client";

import Image from "next/image";
import { getAllProjets, getMyProjets } from "@/app/api/Projet/projet";
import { useEffect, useState } from "react";
import { BriefcaseBusiness, DollarSign } from "lucide-react";
import InvestModal from "./modal/InvestModal"; // Adjust the path if needed
import { Toaster } from "sonner";
import { Search, SlidersHorizontal } from "lucide-react";

export default function ShopCards07() {
  const [projets, setProjets] = useState([]);
  const [selectedProjet, setSelectedProjet] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortKey, setSortKey] = useState("latest");

  const fetchProjets = async () => {
    try {
      const res = await getAllProjets();
      if (res.message === "Success") {
        setProjets(res.projets || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const [ownedProjectIds, setOwnedProjectIds] = useState<string[]>([]);

  useEffect(() => {
    const fetchMyProjects = async () => {
      try {
        const res = await getMyProjets();
        const ids = res.projets.map((p) => p._id); // Extract only the project IDs
        setOwnedProjectIds(ids); // Save them to state
      } catch (error) {
        console.error("Error fetching my projects:", error);
      }
    };

    fetchMyProjects();
  }, []);

  useEffect(() => {
    fetchProjets();
  }, []);

  const ProjectCard = ({ projet }) => {
    const percentage = projet.ROI || 0;
    const initialBudget = projet.initialBudget;
    const remaining = projet.budget;
    const invested = initialBudget - remaining;
    const progress = initialBudget
      ? Math.round((invested / initialBudget) * 100)
      : 0;

    return (
      <div className="col-span-full sm:col-span-6 xl:col-span-3 bg-white dark:bg-gray-800 shadow-[0_0_30px_rgba(0,0,0,0.4)] rounded-xl overflow-hidden">
        <div className="flex flex-col h-full">
          {/* Icon section as image replacement */}
          <div className="relative bg-gray-100 dark:bg-gray-700 h-48 flex items-center justify-center">
            {/* ROI & Status Widget */}
            <div className="absolute top-3 left-3 flex flex-col items-start gap-2">
              <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-400 text-gray-900">
                {projet.statut || "Funding"}
              </span>
              <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-500/20 text-green-700 dark:text-green-400">
                ROI: {percentage}%
              </span>
            </div>

            {/* Like button */}
            <button className="absolute top-0 right-0 mt-4 mr-4">
              <div className="text-gray-100 bg-gray-900/60 rounded-full">
                <span className="sr-only">Like</span>
                <svg className="h-8 w-8 fill-current" viewBox="0 0 32 32">
                  <path d="M22.682 11.318A4.485 4.485 0 0019.5 10a4.377 4.377 0 00-3.5 1.707A4.383 4.383 0 0012.5 10a4.5 4.5 0 00-3.182 7.682L16 24l6.682-6.318a4.5 4.5 0 000-6.364zm-1.4 4.933L16 21.247l-5.285-5A2.5 2.5 0 0112.5 12c1.437 0 2.312.681 3.5 2.625C17.187 12.681 18.062 12 19.5 12a2.5 2.5 0 011.785 4.251h-.003z" />
                </svg>
              </div>
            </button>

            {/* Center Icon */}
            <BriefcaseBusiness className="w-16 h-16 text-gray-500 dark:text-gray-300" />
          </div>

          {/* Card Content */}
          <div className="grow flex flex-col p-5">
            <div className="grow">
              <header className="mb-4">
                <h3 className="text-lg text-gray-800 dark:text-gray-100 font-semibold mb-1">
                  {projet.titre}
                </h3>
                <div className="text-sm text-gray-600 dark:text-gray-300">
                  {projet.description}
                </div>
              </header>

              <div className="mb-5">
                <div className="flex justify-between text-sm space-x-2 mb-2">
                  <div>
                    <span className="font-semibold text-gray-800 dark:text-gray-100">
                      ${projet.budget?.toLocaleString()}
                    </span>{" "}
                    <span className="italic">budget</span>
                  </div>
                  <div className="text-gray-500 dark:text-gray-400">
                    {progress}%
                  </div>
                </div>
                <div className="w-full h-2 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden mb-2">
                  <div
                    className="h-full bg-green-500 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>

                <div className="font-medium text-xs text-gray-500 dark:text-gray-400">
                  100 days left !
                </div>
              </div>
            </div>

            <div>
              <button
                onClick={() => {
                  setSelectedProjet(projet);
                  setIsModalOpen(true);
                }}
                disabled={ownedProjectIds.includes(projet._id?.toString())}
                className={`btn-sm w-full flex items-center justify-center ${
                  ownedProjectIds.includes(projet._id)
                    ? "bg-gray-400 text-gray-200 cursor-not-allowed"
                    : "bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800 dark:hover:bg-white"
                }`}
              >
                <DollarSign className="w-4 h-4 mr-2 bg-green-500 rounded-md text-white" />
                Invest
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
                🚀 Investment Opportunities
              </h2>
              <p className="text-sm text-slate-400">
                Find promising projects to support and grow your capital.
              </p>
            </div>

            {/* Search and Sort Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full md:w-auto">
              {/* Search Bar */}
              <div className="relative w-full sm:w-64">
                <Search className="absolute top-2.5 left-3 text-slate-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search projects..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 text-sm rounded-md bg-slate-800 text-white border border-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 shadow-inner"
                />
              </div>

              {/* Sort Dropdown */}
              <div className="relative w-full sm:w-48">
                <select
                  value={sortKey}
                  onChange={(e) => setSortKey(e.target.value)}
                  className="w-full px-10 py-2 text-sm rounded-md bg-slate-800 text-white border border-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-purple-500 shadow-inner"
                >
                  <option value="latest">Latest</option>
                  <option value="highest_roi">Highest ROI</option>
                  <option value="lowest_budget">Lowest Budget</option>
                  <option value="highest_progress">Most Funded</option>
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
        {[...projets]
          .filter(
            (p) =>
              p.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
              p.description?.toLowerCase().includes(searchTerm.toLowerCase())
          )
          .sort((a, b) => {
            switch (sortKey) {
              case "highest_roi":
                return (b.ROI || 0) - (a.ROI || 0);
              case "lowest_budget":
                return (a.budget || 0) - (b.budget || 0);
              case "highest_progress":
                const progressA =
                  a.initialBudget && a.budget
                    ? (a.initialBudget - a.budget) / a.initialBudget
                    : 0;
                const progressB =
                  b.initialBudget && b.budget
                    ? (b.initialBudget - b.budget) / b.initialBudget
                    : 0;
                return progressB - progressA;
              default:
                return 0; // No sort (default order)
            }
          })
          .map((projet, idx) => (
            <ProjectCard key={projet._id} projet={projet} index={idx} />
          ))}
      </div>
      <InvestModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        projet={selectedProjet}
        onUpdate={(updatedProjet) => {
          setProjets((prev) =>
            prev.map((p) => (p._id === updatedProjet._id ? updatedProjet : p))
          );
        }}
      />
    </>
  );
}
