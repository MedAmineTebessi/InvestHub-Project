"use client";
import { useEffect, useState } from "react";
import MentorProfilModal from "./modal/MentorProfilModal";
import {
  Rocket,
  FileText,
  DollarSign,
  PercentCircle,
  AlertCircle,
  Plus,
  X,
  Clock,
  Users,
  CheckCircle,
  BarChart,
  Layers,
  Trash,
  Edit,
} from "lucide-react";
import {
  getMyProjets,
  CreateProjet,
  deleteProjet,
  editProjet,
} from "@/app/api/Projet/projet";

interface Projet {
  _id?: string;
  titre: string;
  description?: string;
  budget?: number;
  ROI?: number;
  progression?: number;
  statut: "en cours" | "termine";
}

export default function ProjectList() {
  //const [hasMounted, setHasMounted] = useState(false);
  const [projets, setProjets] = useState<Projet[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showMentorModal, setShowMentorModal] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState<any>(null);

  const [formData, setFormData] = useState<Projet>({
    titre: "",
    description: "",
    budget: 0,
    ROI: 0,
    progression: 0,
    statut: "en cours",
  });
  const [selectedProjet, setSelectedProjet] = useState<any>(null);
  const [editForm, setEditForm] = useState({
    titre: "",
    description: "",
    budget: "",
    ROI: "",
    progression: "",
    statut: "",
  });

  // useEffect(() => {
  //   setHasMounted(true);
  // }, []);
  useEffect(() => {
    if (selectedProjet) {
      setEditForm(selectedProjet);
    }
  }, [selectedProjet]);

  async function fetchData() {
    try {
      const res = await getMyProjets();
      if (res.message === "Success") {
        setProjets(res.projets || []);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to fetch projects.");
    }
  }
  useEffect(() => {
    fetchData();
  }, []);

  const handleEditChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveProjet = async () => {
    try {
      const data = await editProjet(selectedProjet._id, editForm);
      if (data.message === "Success") {
        // Replace the old project in state with the updated one
        setProjets((prev) =>
          prev.map((p) => (p._id === selectedProjet._id ? data.projet : p))
        );
      }
      setSelectedProjet(null);
    } catch (err) {
      console.error("Edit failed", err);
    }
  };

  const handleCreate = async () => {
    try {
      const data = await CreateProjet(formData);
      if (data.message === "Success") {
        setProjets((prev) => [...prev, data.projet]);
        setShowModal(false);
        setFormData({
          titre: "",
          description: "",
          budget: 0,
          ROI: 0,
          progression: 0,
          statut: "en cours",
        });
      }
    } catch (err) {
      console.error(err);
      setError("Failed to create project.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-950 text-slate-200 p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-cyan-400">
            Manage Projects
          </h1>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Create, view, and manage all aspects of your projects from one
            immersive dashboard.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-900/30 border-l-4 border-red-500 rounded-xl">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
              <p className="text-red-300">{error}</p>
            </div>
          </div>
        )}

        {/* Project Stats Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Total Projects */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 flex flex-col items-center justify-center">
            <div className="rounded-full bg-violet-500/20 p-3 mb-2">
              <Layers className="h-6 w-6 text-violet-400" />
            </div>
            <div className="text-2xl font-bold">{projets.length}</div>
            <p className="text-xs text-slate-400">Total Projets</p>
          </div>

          {/* Completed Projects */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 flex flex-col items-center justify-center">
            <div className="rounded-full bg-emerald-500/20 p-3 mb-2">
              <CheckCircle className="h-6 w-6 text-emerald-400" />
            </div>
            <div className="text-2xl font-bold">
              {projets.filter((p) => p.statut === "termine").length}
            </div>
            <p className="text-xs text-slate-400">Projets Terminés</p>
          </div>

          {/* Total Budget */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 flex flex-col items-center justify-center">
            <div className="rounded-full bg-cyan-500/20 p-3 mb-2">
              <DollarSign className="h-6 w-6 text-cyan-400" />
            </div>
            <div className="text-2xl font-bold">
              {projets
                .reduce((sum, p) => sum + (p.budget || 0), 0)
                .toLocaleString()}
              €
            </div>
            <p className="text-xs text-slate-400">Budget Total</p>
          </div>

          {/* Average Progression */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 flex flex-col items-center justify-center">
            <div className="rounded-full bg-amber-500/20 p-3 mb-2">
              <BarChart className="h-6 w-6 text-amber-400" />
            </div>
            <div className="text-2xl font-bold">
              {Math.round(
                projets.reduce((sum, p) => sum + (p.progression || 0), 0) /
                  (projets.length || 1)
              )}
              %
            </div>
            <p className="text-xs text-slate-400">Progression Moyenne</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projets.map((projet) => (
            <div
              key={projet._id}
              className="relative bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-2xl shadow-[0_0_25px_rgba(168,85,247,0.1)] p-6 hover:shadow-[0_0_25px_rgba(168,85,247,0.3)] transition-all duration-300"
            >
              <button
                onClick={async () => {
                  if (
                    window.confirm(
                      "Are you sure you want to delete this project?"
                    )
                  ) {
                    try {
                      await deleteProjet(projet._id!);
                      setProjets((prev) =>
                        prev.filter((p) => p._id !== projet._id)
                      );
                    } catch (err) {
                      console.error("Failed to delete project", err);
                      setError(
                        "Une erreur s'est produite lors de la suppression du projet."
                      );
                    }
                  }
                }}
                className="absolute bottom-2 right-2 p-2 rounded-full bg-gray-800/50 hover:bg-gray-700/50 border border-gray-700"
                title="Supprimer ce projet"
              >
                <Trash className="h-4 w-4 text-gray-300" />
              </button>

              <button
                onClick={() => setSelectedProjet(projet)} // opens modal
                className="absolute bottom-2 right-12 p-2 rounded-full bg-gray-800/50 hover:bg-gray-700/50 border border-gray-700"
              >
                <Edit className="h-4 w-4 text-gray-300" />
              </button>

              {/* Status badge - top right */}
              <div className="absolute top-4 right-4">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium border ${
                    projet.statut === "en cours"
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                      : "bg-sky-500/20 text-sky-300 border-sky-500/30"
                  } shadow-[0_0_10px_rgba(16,185,129,0.2)]`}
                >
                  {projet.statut === "en cours" ? "In Progress" : "Completed"}
                </span>
              </div>

              {/* Title and description */}
              <h2 className="text-xl font-bold text-white mb-2">
                {projet.titre}
              </h2>
              <p className="text-slate-400 text-sm mb-4">
                {projet.description || "Aucune description fournie."}
              </p>

              {/* Additional Info */}
              <div className="space-y-2 text-sm text-slate-300 mb-4">
                <div className="flex items-center">
                  <DollarSign className="h-4 w-4 mr-2 text-cyan-400" />
                  <span className="font-medium">Budget:</span>&nbsp;$
                  {projet.budget?.toLocaleString() || 0}
                </div>
                <div className="flex items-center">
                  <Rocket className="h-4 w-4 mr-2 text-purple-400" />
                  <span className="font-medium">ROI:</span>&nbsp;{projet.ROI}%
                </div>
              </div>

              {/* Investors List */}
              {projet.investments?.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-slate-400 text-sm font-semibold mb-2">
                    Investors
                  </h4>
                  <div className="space-y-2 border-l-2 border-cyan-500 pl-4">
                    {projet.investments.map((inv: any, i: number) => (
                      <div
                        key={i}
                        className="flex justify-between items-center text-slate-300"
                      >
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-white">
                            {inv.investor?.firstname || "Unknown"} {inv.investor?.lastname || ""}
                          </span>
                          <span className="text-xs text-slate-400">
                            {inv.investor?.email || "No email"}
                          </span>
                        </div>
                        <span className="text-cyan-400 font-bold">
                          +${inv.amount}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Mentors List */}
              {projet.mentorships?.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-slate-400 text-sm font-semibold mb-2">
                    Mentors
                  </h4>
                  <div className="space-y-2 border-l-2 border-emerald-500 pl-4">
                    {projet.mentorships.map((m: any, i: number) => (
                      <div
                        key={i}
                        className="flex justify-between items-start text-slate-300 gap-4"
                      >
                        <div className="space-y-1">
                          <span className="font-medium text-white">
                            {m.mentor.firstname} {m.mentor.lastname}
                          </span>
                          <span className="text-xs block text-slate-400">
                            {m.mentor.email}
                          </span>
                          <span className="italic text-emerald-300 text-sm block">
                            {m.offerDescription}
                          </span>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedMentor({
                              firstname: m.mentor.firstname,
                              lastname: m.mentor.lastname,
                              email: m.mentor.email,
                              profil: m.mentorProfil,
                            });
                            setShowMentorModal(true);
                          }}
                          className="mt-1 px-3 py-1 text-xs bg-emerald-600 hover:bg-emerald-500 text-white rounded-full transition whitespace-nowrap"
                        >
                          View Profile
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Details grid */}

              {/* Team avatars */}
              {/* <div className="space-y-2">
                  <div className="flex items-center text-slate-400">
                    <Users className="h-4 w-4 mr-2" />
                    <span className="text-sm">Team</span>
                  </div>
                  <div className="flex -space-x-2">
                    {["JD", "AS", "TK", "MR"].map((initials, i) => (
                      <div
                        key={initials}
                        className={`relative h-8 w-8 rounded-full bg-gradient-to-br ${
                          [
                            "from-purple-500 to-indigo-600",
                            "from-cyan-500 to-blue-600",
                            "from-emerald-500 to-green-600",
                            "from-amber-500 to-orange-600",
                          ][i % 4]
                        } flex items-center justify-center text-xs font-medium text-white border-2 border-slate-800 transform transition-transform duration-200 hover:scale-110 hover:z-10`}
                      >
                        {initials}
                      </div>
                    ))}
                    <div className="h-8 w-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-medium border-2 border-slate-800">
                      +3
                    </div>
                  </div>
                </div> */}

              {/* Progress bar */}
              <div className="space-y-2 w-70">
                <div className="flex items-center justify-between text-slate-400">
                  <div className="flex items-center gap-2">
                    <PercentCircle className="h-4 w-4" />
                    <span className="text-sm">Progress</span>
                  </div>
                  <span
                    className={`text-sm font-semibold ${
                      projet.initialBudget &&
                      projet.budget !== undefined &&
                      projet.budget <= 0
                        ? "text-emerald-400"
                        : "text-sky-300"
                    }`}
                  >
                    {projet.initialBudget && projet.budget !== undefined
                      ? Math.round(
                          ((projet.initialBudget - projet.budget) /
                            projet.initialBudget) *
                            100
                        )
                      : 0}
                    %
                  </span>
                </div>

                <div className="w-full h-3 bg-slate-700 rounded-full overflow-hidden border border-slate-600">
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-in-out bg-gradient-to-r from-purple-500 to-cyan-500"
                    style={{
                      width: `${
                        projet.initialBudget && projet.budget !== undefined
                          ? Math.min(
                              ((projet.initialBudget - projet.budget) /
                                projet.initialBudget) *
                                100,
                              100
                            )
                          : 0
                      }%`,
                    }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Floating Add Project Button */}
        <button
          onClick={() => setShowModal(true)}
          className="fixed bottom-6 right-6 z-50 p-4 bg-gradient-to-br from-purple-600 to-cyan-500 text-white rounded-full shadow-lg hover:scale-110 transition-all"
        >
          <Plus className="h-6 w-6" />
        </button>

        {selectedProjet && (
          <div
            className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-projet-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedProjet(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") setSelectedProjet(null);
            }}
            tabIndex={-1}
          >
            <div className="bg-gray-900 rounded-lg shadow-lg w-full max-w-lg p-6 relative border border-gray-700">
              <button
                onClick={() => setSelectedProjet(null)}
                className="absolute top-2 right-2 p-1 bg-gray-800 hover:bg-gray-700 rounded-full"
                aria-label="Fermer le modal"
              >
                <X className="h-4 w-4 text-gray-300" />
              </button>

              <h2
                id="edit-projet-title"
                className="text-xl font-bold text-white mb-4"
              >
                Modifier le projet
              </h2>

              <div className="space-y-4 text-white">
                <div>
                  <label
                    htmlFor="edit-titre"
                    className="block text-sm mb-1 font-medium"
                  >
                    Titre du projet
                  </label>
                  <input
                    id="edit-titre"
                    type="text"
                    name="titre"
                    value={editForm.titre ?? ""}
                    onChange={handleEditChange}
                    placeholder="Titre du projet"
                    className="w-full px-4 py-2 rounded bg-gray-800 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-description"
                    className="block text-sm mb-1 font-medium"
                  >
                    Description
                  </label>
                  <textarea
                    id="edit-description"
                    name="description"
                    value={editForm.description ?? ""}
                    onChange={handleEditChange}
                    placeholder="Décris le projet"
                    rows={4}
                    className="w-full px-4 py-2 rounded bg-gray-800 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="edit-budget"
                      className="block text-sm mb-1 font-medium"
                    >
                      Budget (€)
                    </label>
                    <input
                      id="edit-budget"
                      type="number"
                      name="budget"
                      value={editForm.budget ?? 0}
                      onChange={handleEditChange}
                      placeholder="Budget"
                      className="w-full px-4 py-2 rounded bg-gray-800 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="edit-roi"
                      className="block text-sm mb-1 font-medium"
                    >
                      ROI (%)
                    </label>
                    <input
                      id="edit-roi"
                      type="number"
                      name="ROI"
                      value={editForm.ROI ?? 0}
                      onChange={handleEditChange}
                      placeholder="Retour sur investissement"
                      className="w-full px-4 py-2 rounded bg-gray-800 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="edit-progression"
                    className="block text-sm mb-1 font-medium"
                  >
                    Progression (%)
                  </label>
                  <input
                    id="edit-progression"
                    type="number"
                    name="progression"
                    value={editForm.progression ?? 0}
                    onChange={handleEditChange}
                    placeholder="Progression actuelle"
                    className="w-full px-4 py-2 rounded bg-gray-800 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-statut"
                    className="block text-sm mb-1 font-medium"
                  >
                    Statut
                  </label>
                  <select
                    id="edit-statut"
                    name="statut"
                    value={editForm.statut ?? ""}
                    onChange={handleEditChange}
                    className="w-full px-4 py-2 rounded bg-gray-800 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Sélectionner un statut</option>
                    <option value="en cours">En cours</option>
                    <option value="termine">Terminé</option>
                  </select>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2">
                <button
                  onClick={() => setSelectedProjet(null)}
                  className="px-4 py-2 text-sm text-gray-300 border border-gray-600 rounded hover:bg-gray-700"
                >
                  Annuler
                </button>
                <button
                  onClick={handleSaveProjet}
                  className="px-4 py-2 text-sm text-white bg-blue-600 hover:bg-blue-500 rounded"
                >
                  Sauvegarder
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Create Project Modal */}
        {showModal && (
          <div
            className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowModal(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") setShowModal(false);
            }}
            tabIndex={-1}
          >
            <div className="bg-slate-900 p-6 rounded-2xl w-full max-w-lg shadow-[0_0_30px_rgba(255,255,255,0.1)] border border-slate-700 relative animate-fadeIn">
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white focus:outline-none"
                aria-label="Fermer le modal"
              >
                <X className="h-5 w-5" />
              </button>

              <h2
                id="modal-title"
                className="text-xl font-bold text-white mb-4"
              >
                Créer un nouveau projet
              </h2>

              <div className="space-y-4 text-white">
                <div>
                  <label
                    htmlFor="titre"
                    className="block mb-1 text-sm font-medium"
                  >
                    Titre du projet
                  </label>
                  <input
                    id="titre"
                    type="text"
                    placeholder="Titre du projet"
                    value={formData.titre}
                    onChange={(e) =>
                      setFormData({ ...formData, titre: e.target.value })
                    }
                    className="w-full px-4 py-2 rounded-md bg-slate-800 border border-slate-700 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="description"
                    className="block mb-1 text-sm font-medium"
                  >
                    Description du projet
                  </label>
                  <textarea
                    id="description"
                    placeholder="Décris brièvement le projet"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    rows={4}
                    className="w-full px-4 py-2 rounded-md bg-slate-800 border border-slate-700 focus:ring-2 focus:ring-purple-500 focus:outline-none resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="budget"
                      className="block mb-1 text-sm font-medium"
                    >
                      Budget estimé (en €)
                    </label>
                    <input
                      id="budget"
                      type="number"
                      placeholder="Budget"
                      value={formData.budget}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          budget: Number(e.target.value),
                        })
                      }
                      className="w-full px-4 py-2 rounded-md bg-slate-800 border border-slate-700 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="roi"
                      className="block mb-1 text-sm font-medium"
                    >
                      Retour sur investissement (%)
                    </label>
                    <input
                      id="roi"
                      type="number"
                      placeholder="ROI"
                      value={formData.ROI}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          ROI: Number(e.target.value),
                        })
                      }
                      className="w-full px-4 py-2 rounded-md bg-slate-800 border border-slate-700 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="statut"
                    className="block mb-1 text-sm font-medium"
                  >
                    Statut du projet
                  </label>
                  <select
                    id="statut"
                    value={formData.statut}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        statut: e.target.value as Projet["statut"],
                      })
                    }
                    className="w-full px-4 py-2 rounded-md bg-slate-800 border border-slate-700 text-white focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  >
                    <option value="en cours">En cours</option>
                    <option value="termine">Terminé</option>
                  </select>
                </div>

                <button
                  onClick={handleCreate}
                  className="w-full py-2 bg-gradient-to-r from-purple-500 to-cyan-500 text-white rounded-md hover:opacity-90 transition focus:outline-none mt-2"
                >
                  Ajouter le projet
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      <MentorProfilModal
        isOpen={showMentorModal}
        onClose={() => setShowMentorModal(false)}
        mentor={selectedMentor}
      />
    </div>
  );
}
