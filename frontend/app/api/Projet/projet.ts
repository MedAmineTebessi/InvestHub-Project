import api from "@/lib/axios";

export const CreateProjet = async (formData: any) => {
  const response = await api.post("/createprojet", formData);

  return response.data;
};

export const getMyProjets = async () => {
  const response = await api.get("/getmyprojets");

  return response.data;
};

export const getAllProjets = async () => {
  const response = await api.get("/getallprojects");

  return response.data;
};

export const deleteProjet = async (id: string) => {
  const response = await api.delete(`/deleteprojet/${id}`);

  return response.data;
};

export const editProjet = async (id: string, formData: any) => {
  const response = await api.put(`/editprojet/${id}`, formData);

  return response.data;
};

// 💸 Make an investment in a project
export const investInProjet = async (projectId: string, amount: number) => {
  const response = await api.post(`/invest/${projectId}`, {
    amount,
  });

  return response.data;
};

// 🎓 Offer mentorship to a project
export const offerMentorshipToProjet = async (
  projectId: string,
  offerDescription: string
) => {
  const response = await api.post(`/mentorship/${projectId}`, {
    offerDescription,
  });

  return response.data;
};
