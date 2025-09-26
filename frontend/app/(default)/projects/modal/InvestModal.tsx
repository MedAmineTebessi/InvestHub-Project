"use client";

import { Dialog, Tab, Transition } from "@headlessui/react";
import { Fragment } from "react";
import { DollarSign, GraduationCap } from "lucide-react";
import { toast, Toaster } from "sonner";

import {
  investInProjet,
  offerMentorshipToProjet,
} from "@/app/api/Projet/projet";

import { useState } from "react";

function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function InvestModal({ isOpen, onClose, projet, onUpdate }) {
  const [amount, setAmount] = useState("");
  const [offerDescription, setOfferDescription] = useState("");

  const handleInvestment = async () => {
    try {
      const res = await investInProjet(projet._id, Number(amount));
      toast.success(`You invested $${amount} in "${projet.titre}" 🚀`);

      // Update local budget so UI reflects change immediately
      projet.budget -= Number(amount);
      onUpdate({ ...projet });

      setAmount("");
      onClose();
    } catch (err) {
      toast.error(
        "Investment failed: " +
          (err?.response?.data?.message || err.message || "Unknown error")
      );
    }
  };

  const handleMentorship = async () => {
    try {
      await offerMentorshipToProjet(projet._id, offerDescription);
      toast.success(`Mentorship offered to "${projet.titre}" 🎓`);
      setOfferDescription("");
      onClose();
    } catch (err) {
      toast.error(
        "Mentorship failed: " +
          (err?.response?.data?.message || err.message || "Unknown error")
      );
    }
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-100"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 backdrop-blur-sm bg-black/10" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center px-4 py-8 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-200"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-100"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white dark:bg-gray-800 p-6 text-left align-middle shadow-xl transition-all">
                <Dialog.Title
                  as="h3"
                  className="text-lg font-semibold text-gray-900 dark:text-white mb-4"
                >
                  Help <span className="font-bold">{projet?.titre}</span>
                </Dialog.Title>

                <Tab.Group>
                  <Tab.List className="flex space-x-1 rounded-xl bg-gray-200 dark:bg-gray-700 p-1 mb-6">
                    <Tab
                      className={({ selected }) =>
                        classNames(
                          "w-full py-2 text-sm font-medium rounded-lg",
                          selected
                            ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow"
                            : "text-gray-500 hover:bg-white/60 dark:text-gray-300"
                        )
                      }
                    >
                      <DollarSign className="inline w-4 h-4 mr-1" />
                      Invest
                    </Tab>
                    <Tab
                      className={({ selected }) =>
                        classNames(
                          "w-full py-2 text-sm font-medium rounded-lg",
                          selected
                            ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow"
                            : "text-gray-500 hover:bg-white/60 dark:text-gray-300"
                        )
                      }
                    >
                      <GraduationCap className="inline w-4 h-4 mr-1" />
                      Offer Mentorship
                    </Tab>
                  </Tab.List>

                  <Tab.Panels>
                    {/* Invest Tab */}
                    <Tab.Panel>
                      <div className="text-gray-600 dark:text-gray-300 space-y-3">
                        <div>
                          <label className="text-sm font-semibold">
                            Project Description:
                          </label>
                          <p className="mt-1">{projet?.description}</p>
                        </div>

                        <div className="flex flex-col">
                          <label className="text-sm font-semibold">
                            Project Budget:
                          </label>
                          <input
                            type="text"
                            readOnly
                            value={`$${projet?.budget?.toLocaleString()}`}
                            className="mt-1 px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-100 rounded-md border border-gray-300 dark:border-gray-600 cursor-not-allowed"
                          />
                        </div>

                        <div className="flex flex-col">
                          <label className="text-sm font-semibold">
                            Investment Amount:
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={projet?.budget || 1}
                            className="mt-1 px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100"
                            placeholder="Enter amount to invest"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="mt-6 flex justify-end gap-2">
                        <button
                          type="button"
                          className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-200 dark:bg-gray-700 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600"
                          onClick={onClose}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={
                            !amount ||
                            Number(amount) <= 0 ||
                            Number(amount) > (projet?.budget || 0)
                          }
                          className="px-4 py-2 text-sm font-medium bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                          onClick={handleInvestment}
                        >
                          <DollarSign className="inline w-4 h-4 mr-1" />
                          Confirm Investment
                        </button>
                      </div>
                    </Tab.Panel>

                    {/* Mentorship Tab */}
                    <Tab.Panel>
                      <div className="text-gray-600 dark:text-gray-300">
                        <p>
                          Do you have expertise that could help this business
                          grow? Offer a session or training related to:
                        </p>
                        <ul className="list-disc ml-6 mt-2 space-y-1">
                          <li>Marketing strategy</li>
                          <li>Financial planning</li>
                          <li>Technical mentorship</li>
                          <li>Business development</li>
                        </ul>
                      </div>
                      <div className="flex flex-col mt-4">
                        <label className="text-sm font-semibold mb-1">
                          Describe how you can help:
                        </label>
                        <textarea
                          rows={4}
                          placeholder="e.g. I can mentor the founder in go-to-market strategies..."
                          className="p-3 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100"
                          value={offerDescription}
                          onChange={(e) => setOfferDescription(e.target.value)}
                        />
                      </div>

                      <div className="mt-6 flex justify-end gap-2">
                        <button
                          type="button"
                          className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-200 dark:bg-gray-700 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600"
                          onClick={onClose}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={!offerDescription.trim()}
                          className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                          onClick={handleMentorship}
                        >
                          <GraduationCap className="inline w-4 h-4 mr-1" />
                          Offer Mentorship
                        </button>
                      </div>
                    </Tab.Panel>
                  </Tab.Panels>
                </Tab.Group>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
