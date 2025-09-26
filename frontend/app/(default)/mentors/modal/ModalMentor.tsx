"use client";

import { Fragment, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { Calendar, Clock, X, User, Briefcase, Mail, Phone } from "lucide-react";
import { bookMentorSession } from "@/app/api/MentorSession/MentorSession";

export default function MentorModal({ isOpen, onClose, mentor }) {
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const user = mentor?.userId || {};

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const selectedDateTime = new Date(`${selectedDate} ${selectedTime}`);
      const now = new Date();

      if (selectedDateTime <= now) {
        alert("Please choose a future date and time.");
        setIsSubmitting(false);
        return;
      }

      await bookMentorSession({
        mentorId: mentor.userId,
        date: selectedDate,
        time: selectedTime,
        message,
      });

      alert("Session booked successfully!");
      onClose();
    } catch (error) {
      console.error("Error booking session:", error);
      alert("Failed to book session. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Generate available times (just for demo)
  const availableTimes = [
    "09:00 AM",
    "10:00 AM",
    "11:00 AM",
    "01:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM",
  ];

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/75" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-3xl transform overflow-hidden rounded-2xl bg-white dark:bg-gray-800 p-6 text-left align-middle shadow-xl transition-all">
                <div className="absolute top-4 right-4">
                  <button
                    type="button"
                    className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                    onClick={onClose}
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="flex flex-col md:flex-row gap-6">
                  {/* Mentor Profile Section */}
                  <div className="md:w-1/3">
                    <div className="flex flex-col items-center text-center">
                      <div className="w-32 h-32 rounded-full border-4 border-indigo-500 overflow-hidden bg-gray-200 mb-4">
                        {user.profileImage ? (
                          <img
                            src={user.profileImage || "/placeholder.svg"}
                            alt={user.firstname || "Mentor"}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User className="w-full h-full p-6 text-gray-400" />
                        )}
                      </div>

                      <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-1">
                        {user.firstname || "Anonymous Mentor"}
                      </h3>

                      {mentor.specialite && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200 mb-4">
                          {mentor.specialite}
                        </span>
                      )}

                      <div className="flex items-center justify-center text-gray-700 dark:text-gray-300 mb-2">
                        <Clock className="w-4 h-4 mr-2 text-indigo-500" />
                        <span className="font-semibold">
                          ${mentor.tarifHorraire || 0}
                        </span>
                        <span className="ml-1">/ hour</span>
                      </div>

                      <div className="space-y-2 w-full text-sm text-gray-600 dark:text-gray-400">
                        {user.email && (
                          <div className="flex items-center">
                            <Mail className="w-4 h-4 mr-2 text-indigo-500" />
                            <span>{user.email}</span>
                          </div>
                        )}

                        {user.phone && (
                          <div className="flex items-center">
                            <Phone className="w-4 h-4 mr-2 text-indigo-500" />
                            <span>{user.phone}</span>
                          </div>
                        )}

                        {user.experience && (
                          <div className="flex items-center">
                            <Briefcase className="w-4 h-4 mr-2 text-indigo-500" />
                            <span>{user.experience}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <h4 className="font-medium text-gray-800 dark:text-white mb-2">
                        About
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        {mentor.description || "No description provided."}
                      </p>
                    </div>
                  </div>

                  {/* Booking Form Section */}
                  <div className="md:w-2/3 border-t md:border-t-0 md:border-l border-gray-200 dark:border-gray-700 pt-6 md:pt-0 md:pl-6">
                    <Dialog.Title
                      as="h3"
                      className="text-lg font-medium leading-6 text-gray-900 dark:text-white mb-4"
                    >
                      Book a Session
                    </Dialog.Title>

                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Select Date
                        </label>
                        <div className="relative">
                          <Calendar className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                          <input
                            type="date"
                            required
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="pl-10 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 py-2 text-gray-900 dark:text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Select Time
                        </label>
                        <div className="relative">
                          <Clock className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                          <select
                            required
                            value={selectedTime}
                            onChange={(e) => setSelectedTime(e.target.value)}
                            className="pl-10 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 py-2 text-gray-900 dark:text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                          >
                            <option value="">Select a time</option>
                            {availableTimes.map((time) => (
                              <option key={time} value={time}>
                                {time}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Message (Optional)
                        </label>
                        <textarea
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          rows={4}
                          className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 py-2 px-3 text-gray-900 dark:text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                          placeholder="Describe what you'd like to discuss in this session..."
                        />
                      </div>

                      <div className="pt-4 flex justify-between items-center border-t border-gray-200 dark:border-gray-700">
                        <div className="text-lg font-semibold text-gray-900 dark:text-white">
                          Total: ${mentor.tarifHorraire || 0}
                        </div>

                        <div className="flex gap-3">
                          <button
                            type="button"
                            onClick={onClose}
                            className="inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                          >
                            Cancel
                          </button>

                          <button
                            type="submit"
                            disabled={isSubmitting}
                            className="inline-flex justify-center rounded-md border border-transparent bg-gradient-to-r from-purple-600 to-indigo-600 px-4 py-2 text-sm font-medium text-white hover:from-purple-700 hover:to-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isSubmitting ? "Booking..." : "Book Session"}
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
