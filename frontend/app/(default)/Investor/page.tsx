

"use client"


import { useState, useEffect } from "react";
import {
  Search,
  SlidersHorizontal,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
  XCircle,
  ChevronDown,
  ChevronUp,
  DollarSign,
  Calendar,
  BarChart3,
} from "lucide-react";

// Import the actual API function
import { getMyInvestments } from "@/app/api/Investments/Investments";
import { metadata } from "@/app/layout";

// Types
type User = {
  _id: string;
  firstname?: string;
  lastname?: string;
  email?: string;
};

type Project = {
  _id: string;
  titre: string;
  description: string;
  budget: number;
  initialBudget: number;
  ROI: number;
  progression: number;
  statut: "en cours" | "termine";
};

type Investment = {
  _id: string;
  investor: string | User;
  project: Project;
  amount: number;
  investedAt: string;
};

type InvestmentWithProject = {
  _id: string;
  projectId: string;
  projectTitle: string;
  projectDescription: string;
  amount: number;
  date: string;
  returnPercentage: number;
  status: string;
  category?: string;
};

// Helpers
const determineOutcome = (project: Project): string => {
  if (project.statut === "termine") {
    return project.ROI >= 0 ? "Exited" : "Failed";
  }
  return "Active";
};

const determineCategory = (title: string, description: string): string => {
  const text = (title + " " + description).toLowerCase();

  if (
    text.includes("finance") ||
    text.includes("defi") ||
    text.includes("bank")
  ) {
    return "Finance";
  } else if (
    text.includes("health") ||
    text.includes("bio") ||
    text.includes("medical")
  ) {
    return "Healthcare";
  } else if (
    text.includes("space") ||
    text.includes("orbital") ||
    text.includes("aero")
  ) {
    return "Space";
  } else if (text.includes("food") || text.includes("agri")) {
    return "Food Tech";
  } else if (
    text.includes("ai") ||
    text.includes("intelligence") ||
    text.includes("machine")
  ) {
    return "AI & ML";
  } else if (
    text.includes("green") ||
    text.includes("energy") ||
    text.includes("sustain")
  ) {
    return "Green Tech";
  }

  return "Technology";
};

const transformInvestmentsData = (
  investments: Investment[]
): InvestmentWithProject[] => {
  return investments.map((inv) => {
    const project = inv.project as Project;

    return {
      _id: inv._id,
      projectId: project._id,
      projectTitle: project.titre,
      projectDescription: project.description,
      amount: inv.amount,
      date: inv.investedAt,
      returnPercentage: project.ROI,
      status: determineOutcome(project),
      category: determineCategory(project.titre, project.description),
    };
  });
};

// Main Component
export default function InvestmentHistory() {
  const [investmentsData, setInvestmentsData] = useState<
    InvestmentWithProject[]
  >([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortKey, setSortKey] = useState("latest");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch from backend
  const fetchInvestments = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await getMyInvestments();

      if (!response || !Array.isArray(response)) {
        throw new Error("Invalid response format");
      }

      const transformed = transformInvestmentsData(response);
      setInvestmentsData(transformed);
    } catch (error) {
      console.error("Error fetching investments:", error);
      setError("Failed to load investment data. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInvestments();
  }, []);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-cyan-500/20 text-cyan-400";
      case "Exited":
        return "bg-green-500/20 text-green-400";
      case "Failed":
        return "bg-red-500/20 text-red-400";
      default:
        return "bg-yellow-500/20 text-yellow-400";
    }
  };

  const getReturnColor = (percentage: number) => {
    if (percentage > 0) return "text-green-400";
    if (percentage < 0) return "text-red-400";
    return "text-gray-400";
  };

  const getReturnIcon = (percentage: number) => {
    if (percentage > 0) return <TrendingUp className="w-4 h-4" />;
    if (percentage < 0) return <TrendingDown className="w-4 h-4" />;
    return <Clock className="w-4 h-4" />;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Active":
        return <Clock className="w-4 h-4 text-cyan-400" />;
      case "Exited":
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case "Failed":
        return <XCircle className="w-4 h-4 text-red-400" />;
      default:
        return <Clock className="w-4 h-4 text-yellow-400" />;
    }
  };

  const filteredInvestments = investmentsData
    .filter(
      (inv) =>
        (inv.projectTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
          inv.projectDescription
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          inv.category?.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (filterStatus === null || inv.status === filterStatus)
    )
    .sort((a, b) => {
      switch (sortKey) {
        case "latest":
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        case "oldest":
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        case "highest_amount":
          return b.amount - a.amount;
        case "highest_return":
          return b.returnPercentage - a.returnPercentage;
        default:
          return 0;
      }
    });

  const totalInvested = investmentsData.reduce(
    (sum, inv) => sum + inv.amount,
    0
  );
  const totalReturn = investmentsData.reduce((sum, inv) => {
    const ret = (inv.amount * inv.returnPercentage) / 100;
    return sum + (inv.amount + ret);
  }, 0);
  const totalROI =
    totalInvested > 0
      ? ((totalReturn - totalInvested) / totalInvested) * 100
      : 0;
  const activeInvestments = investmentsData.filter(
    (inv) => inv.status === "Active"
  ).length;
  const exitedInvestments = investmentsData.filter(
    (inv) => inv.status === "Exited"
  ).length;

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 p-6">
        <div className="w-full h-32 backdrop-blur-xl bg-gradient-to-r from-slate-800/60 to-slate-900/60 border border-slate-700 shadow-[0_0_30px_rgba(0,0,0,0.4)] rounded-2xl mb-8 animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-24 bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-lg border border-slate-700/50 rounded-xl animate-pulse"
            ></div>
          ))}
        </div>
        <div className="space-y-8">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex">
              <div className="w-1/2"></div>
              <div className="w-1/2 h-40 bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur-lg border border-slate-700/50 rounded-xl animate-pulse"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-slate-900 p-6 flex items-center justify-center">
        <div className="text-center p-8 bg-slate-800 rounded-xl border border-slate-700 shadow-lg">
          <XCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">
            Error Loading Data
          </h2>
          <p className="text-slate-400 mb-4">{error}</p>
          <button
            onClick={fetchInvestments}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Empty state
  if (investmentsData.length === 0) {
    return (
      <div className="min-h-screen bg-slate-900 p-6">
        <div className="w-full backdrop-blur-xl bg-gradient-to-r from-slate-800/60 to-slate-900/60 border border-slate-700 shadow-[0_0_30px_rgba(0,0,0,0.4)] rounded-2xl p-6 md:p-8 mb-8">
          <h2 className="text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-cyan-400 to-indigo-400 drop-shadow">
            📊 History of Investments
          </h2>
        </div>
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <DollarSign className="w-16 h-16 text-slate-600 mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">
            No Investments Yet
          </h3>
          <p className="text-slate-400 max-w-md mb-6">
            You haven't made any investments yet. Start investing in projects to
            see your investment history here.
          </p>
          <button className="px-6 py-2 bg-gradient-to-r from-purple-500 to-indigo-500 text-white rounded-full hover:from-purple-600 hover:to-indigo-600 transition-all shadow-lg">
            Explore Projects
          </button>
        </div>
      </div>
    );
  }

  console.log("Filtered investments", filteredInvestments);

  return (
    <>
      {/* Header Section */}
      <div className="relative z-10 px-6 pt-10 pb-6">
        <div className="w-full backdrop-blur-xl bg-gradient-to-r from-slate-800/60 to-slate-900/60 border border-slate-700 shadow-[0_0_30px_rgba(0,0,0,0.4)] rounded-2xl p-6 md:p-8 transition-all duration-300">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            {/* Title & Description */}
            <div className="space-y-1">
              <h2 className="text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-cyan-400 to-indigo-400 drop-shadow">
                📊 History of Investments
              </h2>
              <p className="text-sm text-slate-400">
                Track your investment journey and performance over time.
              </p>
            </div>

            {/* Search and Sort Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full md:w-auto">
              {/* Search Bar */}
              <div className="relative w-full sm:w-64">
                <Search className="absolute top-2.5 left-3 text-slate-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search investments..."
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
                  <option value="latest">Latest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="highest_amount">Highest Amount</option>
                  <option value="highest_return">Best Performance</option>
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

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 px-6 mb-8">
        <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-lg border border-slate-700/50 rounded-xl p-4 shadow-[0_0_15px_rgba(0,0,0,0.3)]">
          <div className="flex items-center justify-between">
            <h3 className="text-slate-400 text-sm font-medium">
              Total Invested
            </h3>
            <DollarSign className="w-5 h-5 text-purple-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">
            ${totalInvested.toLocaleString()}
          </p>
        </div>

        <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-lg border border-slate-700/50 rounded-xl p-4 shadow-[0_0_15px_rgba(0,0,0,0.3)]">
          <div className="flex items-center justify-between">
            <h3 className="text-slate-400 text-sm font-medium">Total Return</h3>
            <BarChart3 className="w-5 h-5 text-cyan-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">
            ${totalReturn.toLocaleString()}
          </p>
          <p className={`text-xs font-medium mt-1 ${getReturnColor(totalROI)}`}>
            {totalROI > 0 ? "+" : ""}
            {totalROI.toFixed(2)}% overall
          </p>
        </div>

        <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-lg border border-slate-700/50 rounded-xl p-4 shadow-[0_0_15px_rgba(0,0,0,0.3)]">
          <div className="flex items-center justify-between">
            <h3 className="text-slate-400 text-sm font-medium">
              Active Investments
            </h3>
            <Clock className="w-5 h-5 text-cyan-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">
            {activeInvestments}
          </p>
        </div>

        <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-lg border border-slate-700/50 rounded-xl p-4 shadow-[0_0_15px_rgba(0,0,0,0.3)]">
          <div className="flex items-center justify-between">
            <h3 className="text-slate-400 text-sm font-medium">
              Exited Investments
            </h3>
            <CheckCircle className="w-5 h-5 text-green-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">
            {exitedInvestments}
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 px-6 mb-6">
        <button
          onClick={() => setFilterStatus(null)}
          className={`px-4 py-1.5 text-sm font-medium rounded-full transition-all ${
            filterStatus === null
              ? "bg-indigo-500/30 text-indigo-300 border border-indigo-500/50 shadow-[0_0_10px_rgba(99,102,241,0.3)]"
              : "bg-slate-800/50 text-slate-400 border border-slate-700 hover:bg-slate-700/50"
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilterStatus("Active")}
          className={`px-4 py-1.5 text-sm font-medium rounded-full transition-all ${
            filterStatus === "Active"
              ? "bg-cyan-500/30 text-cyan-300 border border-cyan-500/50 shadow-[0_0_10px_rgba(6,182,212,0.3)]"
              : "bg-slate-800/50 text-slate-400 border border-slate-700 hover:bg-slate-700/50"
          }`}
        >
          Active
        </button>
        <button
          onClick={() => setFilterStatus("Exited")}
          className={`px-4 py-1.5 text-sm font-medium rounded-full transition-all ${
            filterStatus === "Exited"
              ? "bg-green-500/30 text-green-300 border border-green-500/50 shadow-[0_0_10px_rgba(34,197,94,0.3)]"
              : "bg-slate-800/50 text-slate-400 border border-slate-700 hover:bg-slate-700/50"
          }`}
        >
          Exited
        </button>
        <button
          onClick={() => setFilterStatus("Failed")}
          className={`px-4 py-1.5 text-sm font-medium rounded-full transition-all ${
            filterStatus === "Failed"
              ? "bg-red-500/30 text-red-300 border border-red-500/50 shadow-[0_0_10px_rgba(239,68,68,0.3)]"
              : "bg-slate-800/50 text-slate-400 border border-slate-700 hover:bg-slate-700/50"
          }`}
        >
          Failed
        </button>
      </div>

      {/* Timeline */}
      <div className="relative px-6 pb-12">
        {/* Timeline line */}
        <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-purple-500/50 via-cyan-500/50 to-transparent"></div>

        {filteredInvestments.length === 0 ? (
          <div className="flex justify-center items-center py-16">
            <p className="text-slate-400">
              No investments found matching your criteria.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {filteredInvestments.map((investment, index) => (
              <div
                key={investment._id}
                className={`relative flex flex-col md:flex-row ${
                  index % 2 === 0 ? "md:flex-row-reverse" : ""
                } `}
                style={{
                  animationDelay: `${index * 100}ms`,
                  animationFillMode: "forwards",
                }}
              >
                {/* Timeline dot */}
                <div className="absolute left-6 md:left-1/2 transform -translate-x-1/2 w-4 h-4 rounded-full bg-slate-900 border-2 border-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)] z-10"></div>

                {/* Date marker */}
                <div className="ml-12 md:ml-0 md:w-1/2 md:px-8 text-xs text-slate-400 mb-2 md:mb-0 md:text-right">
                  <span
                    className={`inline-block px-2 py-1 rounded-md bg-slate-800/80 border border-slate-700 ${
                      index % 2 === 0 ? "md:mr-6" : "md:ml-6"
                    }`}
                  >
                    <Calendar className="inline-block w-3 h-3 mr-1" />
                    {new Date(investment.date).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>

                {/* Card */}
                <div
                  className={`ml-12 md:ml-0 md:w-1/2 md:px-8 ${
                    index % 2 === 0 ? "md:text-right" : ""
                  }`}
                >
                  <div className="bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur-lg border border-slate-700/50 rounded-xl overflow-hidden shadow-[0_0_20px_rgba(0,0,0,0.4)] hover:shadow-[0_0_25px_rgba(0,0,0,0.5)] transition-all duration-300 hover:scale-[1.02]">
                    <div className="p-4">
                      {/* Header */}
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lg font-bold text-white">
                          {investment.projectTitle}
                        </h3>
                        <span
                          className={`px-2 py-1 text-xs font-semibold rounded-full flex items-center gap-1 ${getStatusColor(
                            investment.status
                          )}`}
                        >
                          {getStatusIcon(investment.status)}
                          {investment.status}
                        </span>
                      </div>

                      {/* Category */}
                      <div className="mb-3">
                        <span className="text-xs text-slate-400">
                          {investment.category}
                        </span>
                      </div>

                      {/* Investment details */}
                      <div className="grid grid-cols-2 gap-4 mb-3">
                        <div>
                          <p className="text-xs text-slate-400">Investment</p>
                          <p className="text-lg font-bold text-white">
                            ${investment.amount.toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-400">Return</p>
                          <p
                            className={`text-lg font-bold flex items-center gap-1 ${getReturnColor(
                              investment.returnPercentage
                            )}`}
                          >
                            {getReturnIcon(investment.returnPercentage)}
                            {investment.returnPercentage > 0 ? "+" : ""}
                            {investment.returnPercentage}%
                          </p>
                        </div>
                      </div>

                      {/* Expand button */}
                      <button
                        onClick={() => toggleExpand(investment._id)}
                        className="w-full flex items-center justify-center gap-1 text-xs text-slate-400 hover:text-white transition-colors py-1 border-t border-slate-700/50 mt-2"
                      >
                        {expandedId === investment._id ? (
                          <>
                            Less details <ChevronUp className="w-3 h-3" />
                          </>
                        ) : (
                          <>
                            More details <ChevronDown className="w-3 h-3" />
                          </>
                        )}
                      </button>

                      {/* Expanded details */}
                      <div
                        className={`overflow-hidden transition-all duration-300 ${
                          expandedId === investment._id
                            ? "max-h-96 opacity-100 pt-3 border-t border-slate-700/50 mt-2"
                            : "max-h-0 opacity-0 mt-0 pt-0"
                        }`}
                      >
                        <div className="grid grid-cols-2 gap-4 mb-3">
                          <div>
                            <p className="text-xs text-slate-400">Project ID</p>
                            <p className="text-sm text-white truncate">
                              {investment.projectId}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-400">
                              Return Amount
                            </p>
                            <p className="text-sm text-white">
                              $
                              {(
                                (investment.amount *
                                  investment.returnPercentage) /
                                100
                              ).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-slate-400 mb-1">
                            Description
                          </p>
                          <p className="text-sm text-slate-300">
                            {investment.projectDescription}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Glowing border effect based on status */}
                    <div
                      className={`h-1 w-full ${
                        investment.status === "Active"
                          ? "bg-gradient-to-r from-cyan-500 to-blue-500"
                          : investment.status === "Exited"
                          ? "bg-gradient-to-r from-green-500 to-emerald-500"
                          : "bg-gradient-to-r from-red-500 to-pink-500"
                      }`}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
