import axios from "axios";

const API_URL = "http://localhost:3000";

interface UpdateRequestData {
  title: string;
  description?: string;
  type?: string;
  approverUser?: { id: string };
}

export interface FetchRequestsParams {
  userId: string;                 
  role: string;                   
  page?: number;                  
  limit?: number;                 
  search?: string;                
  type?: string;                  
  status?: string;                
  requesterId?: string;           
}

export const fetchRequestDetail = async (requestId: string) => {
  const res = await axios.get(`${API_URL}/requests/${requestId}`);
  return res.data;
};

export const updateRequestStatus = async (
  requestId: string,
  userId: string,
  status: "Aprobado" | "Rechazado",
  comment?: string,
) => {
    console.log("Updating request status:", {  userId });
  const res = await axios.put(`${API_URL}/requests/${requestId}`, {
    userId,
    status,
    comment,
  });
  return res.data;
};

export async function createRequest(data: any) {
  const res = await fetch(`${API_URL}/requests`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear solicitud");
  return res.json();
}

export const updateRequest = async (
  requestId: string,
  userId: string,
  data: UpdateRequestData
) => {
  const res = await axios.put(`${API_URL}/requests/update/${requestId}`, {
    ...data,
    user: userId,
  });
  return res.data;
};

export const fetchRequestsByFilter = async (params: FetchRequestsParams) => {
  console.log('Llega aquí', params)
  const res = await axios.post(`${API_URL}/requests/filter`, params, {
    headers: { "Content-Type": "application/json" },
  });
  console.log('alo', res)
  return res.data;
};
