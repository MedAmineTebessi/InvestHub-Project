"use client";

import { useEffect, useState } from "react";
import {
  X,
  Calendar,
  Clock,
  User,
  MessageSquare,
  CheckCircle,
  XCircle,
  AlertCircle,
  Video,
  FileText,
  MapPin,
  Coffee,
  RotateCcw,
  Trash2,
  Mail,
  Phone,
  Edit,
} from "lucide-react";

import {
  acceptMentorSession,
  declineMentorSession,
} from "@/app/api/MentorSession/MentorSession";

export default function SessionDetailsModal({
  isOpen,
  onClose,
  session,
  onSessionUpdate,
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [notes, setNotes] = useState(session?.notes || "");
  const [isEditingNotes, setIsEditingNotes] = useState(false);

  // Handle modal animation
  useEffect(() => {
    if (!isOpen) {
      setIsClosing(false);
    }
  }, [isOpen]);

  const closeWithAnimation = () => {
    setIsClosing(true);
    setTimeout(() => {
      onClose();
    }, 300);
  };

  // If modal is not open, don't render anything
  if (!isOpen && !isClosing) return null;

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "scheduled":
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
      case "scheduled":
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
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    }).format(date);
  };

  const handleAcceptSession = async () => {
    try {
      await acceptMentorSession(session._id);
      alert("Session accepted!");
      if (typeof onSessionUpdate === "function") {
        onSessionUpdate(session._id, "confirmed");
      }
      closeWithAnimation();
    } catch (err) {
      console.error("Accept failed:", err);
      alert("Failed to accept session. Please try again.");
    }
  };

  const handleDeclineSession = async () => {
    const confirmed = confirm("Are you sure you want to decline this session?");
    if (!confirmed) return;

    setIsLoading(true);

    try {
      const response = await declineMentorSession(session._id);

      if (response?.success || response?.message === "Session declined") {
        alert("Session declined!");

        if (typeof onSessionUpdate === "function") {
          onSessionUpdate(session._id, "cancelled");
        }

        closeWithAnimation();
      } else {
        alert("Something went wrong. Please try again.");
      }
    } catch (err) {
      console.error("Decline failed:", err);
      alert("Failed to decline session. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelSession = async () => {
    if (!confirm("Are you sure you want to cancel this session?")) return;

    setIsLoading(true);
    try {
      // Here you would implement the actual cancellation logic
      // For example: await cancelMentorSession(session._id);

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      alert("Session cancelled successfully!");
      closeWithAnimation();
    } catch (error) {
      console.error("Error cancelling session:", error);
      alert("Failed to cancel session. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRescheduleSession = async () => {
    // Here you would implement the rescheduling logic or navigation
    alert("Reschedule functionality would open here");
  };

  const handleSaveNotes = async () => {
    setIsLoading(true);
    try {
      // Here you would implement the actual save notes logic
      // For example: await updateSessionNotes(session._id, notes);

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setIsEditingNotes(false);
      alert("Notes saved successfully!");
    } catch (error) {
      console.error("Error saving notes:", error);
      alert("Failed to save notes. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const isFutureSession = () => {
    if (!session.date || !session.time) return false;
    const sessionDate = new Date(`${session.date} ${session.time}`);
    return sessionDate > new Date();
  };

  const isPending = session.status === "pending";
  const canAccept = isPending;
  const canDecline = isPending;
  const canCancel = session.status === "confirmed" && isFutureSession();
  const canReschedule = session.status === "confirmed" && isFutureSession();
  const canJoin = session.status === "confirmed" && isFutureSession();

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black transition-opacity duration-300 ${
          isClosing ? "opacity-0" : "opacity-75"
        }`}
        onClick={closeWithAnimation}
      ></div>

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4 text-center">
        <div
          className={`w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white dark:bg-gray-800 p-6 text-left align-middle shadow-xl transition-all duration-300 ${
            isClosing ? "opacity-0 scale-95" : "opacity-100 scale-100"
          }`}
        >
          <div className="absolute top-4 right-4">
            <button
              type="button"
              className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
              onClick={closeWithAnimation}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <h3 className="text-lg font-medium leading-6 text-gray-900 dark:text-white mb-4">
            {isPending ? "Session Request" : "Session Details"}
          </h3>

          {/* Status Badge */}
          <div className="mb-6">
            <div
              className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium ${getStatusColor(
                session.status
              )}`}
            >
              {getStatusIcon(session.status)}
              <span className="ml-2">{session.status || "Unknown Status"}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Left Column - Session Info */}
            <div className="md:col-span-2 space-y-6">
              {/* Session Type & Specialty */}
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600">
                  <Coffee className="w-4 h-4 mr-1" />
                  {session.sessionType || "Mentoring"}
                </span>

                {session.specialite && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600">
                    <FileText className="w-4 h-4 mr-1" />
                    {session.specialite}
                  </span>
                )}

                {session.duration && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600">
                    <Clock className="w-4 h-4 mr-1" />
                    {session.duration} min
                  </span>
                )}
              </div>

              {/* Date & Time */}
              <div className="bg-gray-50 dark:bg-gray-700/30 rounded-lg p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-purple-500 mt-0.5" />
                  <div>
                    <div className="font-medium text-gray-800 dark:text-gray-200">
                      Date
                    </div>
                    <div className="text-gray-600 dark:text-gray-400">
                      {formatDate(session.date)}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-purple-500 mt-0.5" />
                  <div>
                    <div className="font-medium text-gray-800 dark:text-gray-200">
                      Time
                    </div>
                    <div className="text-gray-600 dark:text-gray-400">
                      {session.time || "No time specified"}
                    </div>
                  </div>
                </div>

                {session.location && (
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-purple-500 mt-0.5" />
                    <div>
                      <div className="font-medium text-gray-800 dark:text-gray-200">
                        Location
                      </div>
                      <div className="text-gray-600 dark:text-gray-400">
                        {session.location}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Message */}
              {session.message && (
                <div className="bg-gray-50 dark:bg-gray-700/30 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <MessageSquare className="w-5 h-5 text-purple-500 mt-0.5" />
                    <div>
                      <div className="font-medium text-gray-800 dark:text-gray-200 mb-1">
                        Message from Mentee
                      </div>
                      <div className="text-gray-600 dark:text-gray-400 whitespace-pre-line">
                        {session.message}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Notes (if any) */}
              <div className="bg-gray-50 dark:bg-gray-700/30 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <FileText className="w-5 h-5 text-purple-500 mt-0.5" />
                  <div className="w-full">
                    <div className="font-medium text-gray-800 dark:text-gray-200 mb-1 flex justify-between items-center">
                      <span>Your Notes</span>
                      {!isEditingNotes && (
                        <button
                          onClick={() => setIsEditingNotes(true)}
                          className="text-purple-500 hover:text-purple-600 p-1 rounded-full hover:bg-purple-100 dark:hover:bg-purple-900/20"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {isEditingNotes ? (
                      <div className="space-y-2">
                        <textarea
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                          rows={4}
                          placeholder="Add your notes about this session..."
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setIsEditingNotes(false)}
                            className="px-3 py-1 text-xs rounded-md border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={handleSaveNotes}
                            className="px-3 py-1 text-xs rounded-md bg-purple-600 hover:bg-purple-700 text-white"
                            disabled={isLoading}
                          >
                            {isLoading ? "Saving..." : "Save Notes"}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-gray-600 dark:text-gray-400 whitespace-pre-line">
                        {notes ||
                          "No notes yet. Click the edit button to add notes about this session."}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Mentee & Actions */}
            <div className="space-y-6">
              {/* Mentee */}
              <div className="bg-gray-50 dark:bg-gray-700/30 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <User className="w-5 h-5 text-purple-500 mt-0.5" />
                  <div>
                    <div className="font-medium text-gray-800 dark:text-gray-200 mb-1">
                      Mentee
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-600 overflow-hidden">
                        {session.mentee?.profileImage ? (
                          <img
                            src={
                              session.mentee.profileImage || "/placeholder.svg"
                            }
                            alt="Profile"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User className="w-full h-full p-2 text-gray-400" />
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-gray-800 dark:text-gray-200">
                          {session.mentee?.firstname || "Unknown Mentee"}
                        </div>
                        {session.mentee?.email && (
                          <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {session.mentee.email}
                          </div>
                        )}
                        {session.mentee?.phone && (
                          <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {session.mentee.phone}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-3">
                {canAccept && (
                  <button
                    className="w-full px-4 py-2 flex items-center justify-center gap-2 rounded-md bg-green-600 hover:bg-green-700 text-white font-medium transition-colors"
                    onClick={handleAcceptSession}
                    disabled={isLoading}
                  >
                    <CheckCircle className="w-4 h-4" />
                    {isLoading ? "Accepting..." : "Accept Request"}
                  </button>
                )}

                {canJoin && (
                  <button className="w-full px-4 py-2 flex items-center justify-center gap-2 rounded-md bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-medium transition-colors">
                    <Video className="w-4 h-4" />
                    Join Session
                  </button>
                )}

                {canReschedule && (
                  <button
                    className="w-full px-4 py-2 flex items-center justify-center gap-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 font-medium transition-colors"
                    onClick={handleRescheduleSession}
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reschedule
                  </button>
                )}

                {canDecline && (
                  <button
                    className="w-full px-4 py-2 flex items-center justify-center gap-2 rounded-md border border-red-200 dark:border-red-800/30 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 font-medium transition-colors"
                    onClick={() => handleDeclineSession(session._id)}
                    disabled={isLoading}
                  >
                    <XCircle className="w-4 h-4" />
                    {isLoading ? "Declining..." : "Decline Request"}
                  </button>
                )}

                {canCancel && (
                  <button
                    className="w-full px-4 py-2 flex items-center justify-center gap-2 rounded-md border border-red-200 dark:border-red-800/30 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 font-medium transition-colors"
                    onClick={handleCancelSession}
                    disabled={isLoading}
                  >
                    <Trash2 className="w-4 h-4" />
                    {isLoading ? "Cancelling..." : "Cancel Session"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
