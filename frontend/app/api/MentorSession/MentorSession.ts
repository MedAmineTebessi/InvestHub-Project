import api from "@/lib/axios"

export const bookMentorSession = async ({
  mentorId,
  date,
  time,
  message,
}: {
  mentorId: string
  date: string
  time: string
  message?: string
}) => {
  const response = await api.post("/bookSession", {
    mentorId,
    date,
    time,
    message,
  })

  return response.data
}

export const getMentorSessions = async () => {
  const response = await api.get("/sessions")
  return response.data
}

export const acceptMentorSession = async (sessionId: string) => {
  const response = await api.put(`/sessions/accept/${sessionId}`);
  return response.data;
};

export const declineMentorSession = async (sessionId: string) => {
  const response = await api.put(`/sessions/decline/${sessionId}`);
  return response.data;
};

export const completeMentorSession = async (sessionId: string) => {
  const response = await api.patch(`/sessions/complete/${sessionId}`);
  return response.data;
};


