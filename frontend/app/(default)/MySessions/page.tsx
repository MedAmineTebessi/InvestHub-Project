"use client";

import { useEffect, useState } from "react";
import {
  getMentorSessions,
  declineMentorSession,
  acceptMentorSession,
  completeMentorSession,
} from "@/app/api/MentorSession/MentorSession";
import {
  Calendar,
  Clock,
  User,
  MessageSquare,
  CheckCircle,
  XCircle,
  AlertCircle,
  CalendarDays,
  ListFilter,
  RotateCcw,
  Search,
  ChevronRight,
  Video,
  FileText,
  Coffee,
  Filter,
  Download,
  Plus,
} from "lucide-react";
import SessionDetailsModal from "./SessionDetailsModal/SessionDetailsModal";

export default function MySessions() {
  const [sessions, setSessions] = useState([]);
  const [filteredSessions, setFilteredSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeView, setActiveView] = useState("list");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSession, setSelectedSession] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentTab, setCurrentTab] = useState("pending");

  useEffect(() => {
    const fetchSessions = async () => {
      setIsLoading(true);
      try {
        const res = await getMentorSessions();
        setSessions(res.sessions || []);
        setFilteredSessions(res.sessions || []);
      } catch (error) {
        console.error("Error fetching sessions:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSessions();
  }, []);

  useEffect(() => {
    // Filter sessions based on search term and current tab
    const filtered = sessions.filter((session) => {
      const matchesSearch =
        session.mentee?.firsname
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        session.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        session.date?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        session.time?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        session.specialite?.toLowerCase().includes(searchTerm.toLowerCase());

      if (!matchesSearch) return false;

      // Filter based on tab
      const sessionDate = new Date(`${session.date} ${session.time}`);
      const now = new Date();

      if (currentTab === "pending") {
        return session.status === "pending";
      } else if (currentTab === "upcoming") {
        return sessionDate > now && session.status === "confirmed";
      } else if (currentTab === "past") {
        return sessionDate < now || session.status === "completed";
      } else if (currentTab === "cancelled") {
        return session.status === "cancelled";
      }

      return true; // "all" tab
    });

    setFilteredSessions(filtered);
  }, [searchTerm, sessions, currentTab]);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "confirmed":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
      case "completed":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case "cancelled":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300";
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "confirmed":
        return <Calendar className="w-4 h-4" />;
      case "completed":
        return <CheckCircle className="w-4 h-4" />;
      case "cancelled":
        return <XCircle className="w-4 h-4" />;
      case "pending":
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Calendar className="w-4 h-4" />;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  };

  const handleViewSession = (session) => {
    setSelectedSession(session);
    setIsModalOpen(true);
  };

  const handleAcceptSession = async (sessionId: string) => {
    try {
      await acceptMentorSession(sessionId);
      alert("Session accepted!");
      setSessions((prev) =>
        prev.map((s) =>
          s._id === sessionId ? { ...s, status: "confirmed" } : s
        )
      );
    } catch (err) {
      console.error(err);
      alert("Failed to accept session");
    }
  };

  const handleDeclineSession = async (sessionId: string) => {
    if (!confirm("Are you sure you want to decline this session?")) return;

    try {
      await declineMentorSession(sessionId);
      alert("Session declined!");
      setSessions((prev) =>
        prev.map((s) =>
          s._id === sessionId ? { ...s, status: "cancelled" } : s
        )
      );
    } catch (err) {
      console.error(err);
      alert("Failed to decline session");
    }
  };

  // Group sessions by date for calendar view
  const sessionsByDate = {};
  filteredSessions.forEach((session) => {
    if (!session.date) return;
    if (!sessionsByDate[session.date]) {
      sessionsByDate[session.date] = [];
    }
    sessionsByDate[session.date].push(session);
  });

  // Get dates for calendar view
  const dates = Object.keys(sessionsByDate).sort();

  const renderEmptyState = () => (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="w-24 h-24 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mb-6">
        <Calendar className="w-12 h-12 text-purple-500 dark:text-purple-400" />
      </div>
      <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
        No sessions found
      </h3>
      <p className="text-gray-500 dark:text-gray-400 max-w-md mb-6">
        {currentTab === "pending"
          ? "You don't have any pending session requests. Check back later for new mentoring requests."
          : currentTab === "upcoming"
          ? "You don't have any upcoming mentor sessions scheduled."
          : currentTab === "past"
          ? "You don't have any past sessions. Once you complete sessions, they will appear here."
          : currentTab === "cancelled"
          ? "You don't have any cancelled sessions. That's great!"
          : "No sessions match your search criteria. Try adjusting your filters or search term."}
      </p>
      <button className="px-4 py-2 rounded-md bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-medium transition-colors">
        Update Availability
      </button>
    </div>
  );

  const renderListView = () => (
    <div className="space-y-4">
      {filteredSessions.map((session) => (
        <div
          key={session._id}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow duration-200"
        >
          <div className="flex flex-col md:flex-row">
            {/* Left side - Date column */}
            <div className="bg-gray-50 dark:bg-gray-900/50 p-4 md:w-48 flex flex-row md:flex-col items-center md:items-start justify-between md:justify-start">
              <div className="text-center md:text-left">
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  {formatDate(session.date)}
                </div>
                <div className="font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-1">
                  <Clock className="w-4 h-4 text-purple-500" />
                  {session.time || "No time specified"}
                </div>
              </div>

              <div
                className={`px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1 mt-0 md:mt-3 ${getStatusColor(
                  session.status
                )}`}
              >
                {getStatusIcon(session.status)}
                {session.status || "Unknown"}
              </div>
            </div>

            {/* Right side - Session details */}
            <div className="p-4 flex-1">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-1 flex items-center gap-2">
                    <User className="w-4 h-4 text-purple-500" />
                    Request from {session.mentee?.firstname || "Unknown"}{" "}
                    {session.mentee?.lastname || ""}
                  </h3>

                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600">
                      <Coffee className="w-3 h-3 mr-1" />
                      {session.sessionType || "Mentoring"}
                    </span>

                    {session.specialite && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600">
                        <FileText className="w-3 h-3 mr-1" />
                        {session.specialite}
                      </span>
                    )}

                    {session.duration && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600">
                        <Clock className="w-3 h-3 mr-1" />
                        {session.duration} min
                      </span>
                    )}
                  </div>

                  {session.message && (
                    <div className="text-sm text-gray-600 dark:text-gray-400 flex items-start gap-1 mb-3">
                      <MessageSquare className="w-4 h-4 text-purple-500 mt-0.5 flex-shrink-0" />
                      <span className="line-clamp-2">{session.message}</span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 self-end md:self-center">
                  {session.status === "pending" && (
                    <>
                      <button
                        onClick={() => handleAcceptSession(session._id)}
                        className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-green-600 hover:bg-green-700 text-white transition-colors"
                      >
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Accept
                      </button>
                      <button
                        onClick={() => handleDeclineSession(session._id)}
                        className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md border border-red-300 text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <XCircle className="w-3 h-3 mr-1" />
                        Decline
                      </button>
                    </>
                  )}

                  {session.status === "confirmed" &&
                    new Date(`${session.date} ${session.time}`) >
                      new Date() && (
                      <button className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
                        <Video className="w-3 h-3 mr-1" />
                        Join
                      </button>
                    )}

                  {["confirmed"].includes(session.status) &&
                    new Date(`${session.date} ${session.time}`) >
                      new Date() && (
                      <button
                        onClick={async () => {
                          try {
                            const response = await completeMentorSession(
                              session._id
                            );
                            alert("Session marked as completed.");
                            setSessions((prev) =>
                              prev.map((s) =>
                                s._id === session._id
                                  ? { ...s, status: "completed" }
                                  : s
                              )
                            );
                          } catch (err) {
                            console.error(err);
                            alert("Failed to mark session as completed.");
                          }
                        }}
                        className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                      >
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Complete
                      </button>
                    )}

                  <button
                    className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-purple-600 hover:bg-purple-700 text-white transition-colors"
                    onClick={() => handleViewSession(session)}
                  >
                    Details
                    <ChevronRight className="w-3 h-3 ml-1" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}

      {filteredSessions.length === 0 && renderEmptyState()}
    </div>
  );

  const renderCalendarView = () => (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
      {dates.length > 0 ? (
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {dates.map((date) => (
            <div key={date} className="p-4">
              <div className="font-semibold text-gray-800 dark:text-gray-200 mb-3 pb-2 border-b border-gray-100 dark:border-gray-700 flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-purple-500" />
                {formatDate(date)}
              </div>

              <div className="space-y-3 pl-6">
                {sessionsByDate[date].map((session) => (
                  <div
                    key={session._id}
                    className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer"
                    onClick={() => handleViewSession(session)}
                  >
                    <div className="w-1 h-12 rounded-full bg-purple-500"></div>

                    <div className="flex-shrink-0 w-16 text-sm font-medium text-gray-700 dark:text-gray-300">
                      {session.time || "No time"}
                    </div>

                    <div className="flex-1">
                      <div className="font-medium text-gray-800 dark:text-gray-200">
                        Session with{" "}
                        {session.mentee?.firstname || "Unknown Mentee username"}{" "}
                        {session.mentee?.lastname || "Unknown Mentee lastname"}
                      </div>

                      {session.message && (
                        <div className="text-sm text-gray-500 dark:text-gray-400 line-clamp-1">
                          {session.message}
                        </div>
                      )}
                    </div>

                    <div
                      className={`px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(
                        session.status
                      )}`}
                    >
                      {getStatusIcon(session.status)}
                      {session.status || "Unknown"}
                    </div>

                    {session.status === "pending" && (
                      <div className="flex gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAcceptSession(session._id);
                          }}
                          className="p-1 rounded-full bg-green-100 text-green-600 hover:bg-green-200"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeclineSession(session._id);
                          }}
                          className="p-1 rounded-full bg-red-100 text-red-600 hover:bg-red-200"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        renderEmptyState()
      )}
    </div>
  );

  return (
    <>
      {/* Header Section */}
      <div className="relative z-10 px-6 pt-10 pb-6">
        <div className="w-full backdrop-blur-xl bg-gradient-to-r from-slate-800/60 to-slate-900/60 border border-slate-700 shadow-[0_0_30px_rgba(0,0,0,0.4)] rounded-2xl p-6 md:p-8 transition-all duration-300">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            {/* Title & Description */}
            <div className="space-y-1">
              <h2 className="text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-cyan-400 to-indigo-400 drop-shadow">
                Mentoring Requests
              </h2>
              <p className="text-sm text-slate-400">
                Manage your mentoring requests and scheduled sessions
              </p>
            </div>

            {/* Search and View Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full md:w-auto">
              {/* Search Bar */}
              <div className="relative w-full sm:w-64">
                <Search className="absolute top-2.5 left-3 text-slate-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search requests..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 text-sm rounded-md bg-slate-800 text-white border border-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 shadow-inner"
                />
              </div>

              {/* View Toggle */}
              <div className="flex rounded-md overflow-hidden border border-slate-700">
                <button
                  className={`flex items-center px-3 py-2 text-sm font-medium ${
                    activeView === "list"
                      ? "bg-purple-600 hover:bg-purple-700 text-white"
                      : "bg-transparent text-slate-400 hover:text-white"
                  }`}
                  onClick={() => setActiveView("list")}
                >
                  <ListFilter className="w-4 h-4 mr-2" />
                  List
                </button>
                <button
                  className={`flex items-center px-3 py-2 text-sm font-medium ${
                    activeView === "calendar"
                      ? "bg-purple-600 hover:bg-purple-700 text-white"
                      : "bg-transparent text-slate-400 hover:text-white"
                  }`}
                  onClick={() => setActiveView("calendar")}
                >
                  <CalendarDays className="w-4 h-4 mr-2" />
                  Calendar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-6 pb-10">
        <div className="w-full">
          <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
            {/* Custom Tabs */}
            <div className="flex bg-slate-800/60 border border-slate-700 rounded-md overflow-hidden">
              <button
                onClick={() => setCurrentTab("pending")}
                className={`px-4 py-2 text-sm font-medium ${
                  currentTab === "pending"
                    ? "bg-purple-600 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Pending
              </button>
              <button
                onClick={() => setCurrentTab("upcoming")}
                className={`px-4 py-2 text-sm font-medium ${
                  currentTab === "upcoming"
                    ? "bg-purple-600 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Upcoming
              </button>
              <button
                onClick={() => setCurrentTab("past")}
                className={`px-4 py-2 text-sm font-medium ${
                  currentTab === "past"
                    ? "bg-purple-600 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Past
              </button>
              <button
                onClick={() => setCurrentTab("cancelled")}
                className={`px-4 py-2 text-sm font-medium ${
                  currentTab === "cancelled"
                    ? "bg-purple-600 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Cancelled
              </button>
              <button
                onClick={() => setCurrentTab("all")}
                className={`px-4 py-2 text-sm font-medium ${
                  currentTab === "all"
                    ? "bg-purple-600 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                All
              </button>
            </div>

            <div className="flex gap-2">
              <button className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium rounded-md border border-slate-700 text-slate-400 hover:text-white">
                <Filter className="w-4 h-4" />
                Filter
              </button>
              <button className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium rounded-md border border-slate-700 text-slate-400 hover:text-white">
                <Download className="w-4 h-4" />
                Export
              </button>
              <button className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium rounded-md bg-purple-600 hover:bg-purple-700 text-white">
                <Plus className="w-4 h-4" />
                Set Availability
              </button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="mt-0">
            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
              </div>
            ) : activeView === "list" ? (
              renderListView()
            ) : (
              renderCalendarView()
            )}
          </div>
        </div>
      </div>

      {/* Session Details Modal */}
      {selectedSession && (
        <SessionDetailsModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          session={selectedSession}
          onSessionUpdate={(id, newStatus) =>
            setSessions((prev) =>
              prev.map((s) => (s._id === id ? { ...s, status: newStatus } : s))
            )
          }
        />
      )}
    </>
  );
}
