import axios from "axios";

const api = axios.create({ baseURL: "http://127.0.0.1:8000/api" });

export const createGame = () => api.post("/game/").then((r) => r.data);
export const analyze = (key) => api.get(`/game/${key}/analyze/`).then((r) => r.data.plans);
export const applyManage = (key, manage) => api.post(`/game/${key}/manage/`, { manage }).then((r) => r.data);