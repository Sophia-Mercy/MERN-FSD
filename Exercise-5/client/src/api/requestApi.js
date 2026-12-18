import axiosClient from "./axiosClient";

export const createDraftApi = (payload) => axiosClient.post("/requests", payload);
export const getMyRequestsApi = () => axiosClient.get("/requests/my");
export const getAllRequestsApi = () => axiosClient.get("/requests");
export const getRequestByIdApi = (id) => axiosClient.get(`/requests/${id}`);
export const updateDraftApi = (id, payload) => axiosClient.patch(`/requests/${id}`, payload);
export const submitDraftApi = (id) => axiosClient.patch(`/requests/${id}/submit`);
export const discardDraftApi = (id) => axiosClient.delete(`/requests/${id}`);
export const cancelRequestApi = (id) => axiosClient.patch(`/requests/${id}/cancel`);
export const decideRequestApi = (id, payload) => axiosClient.patch(`/requests/${id}/status`, payload);