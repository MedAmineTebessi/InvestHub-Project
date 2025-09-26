import api from "@/lib/axios"

export const getMyInvestments = async () => {
    const response = await api.get("/investments");
    return response.data;
};