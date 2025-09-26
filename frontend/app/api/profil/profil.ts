import api from "@/lib/axios";



export const addProfile = async (formData: any) => {
  const response = await api.post("/addprofile", formData);

  return response.data;
};

export const getProfils = async () => {
  const response = await api.get("/getprofils");

  return response.data;
};

export const editProfile = async (id: string, formData: any) => {
  const response = await api.put(`/editprofile/${id}`, formData);

  return response.data;
};

export const getAllMentors = async () => {
  const response = await api.get("/mentors");
  return response.data;
};