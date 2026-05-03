import axios from "axios";

const API_BASE_URL = "http://localhost:8080/tasks";

export const getTasks = (params) => {
  return axios.get(API_BASE_URL, { params });
};

export const deleteTask = (id) => {
  return axios.delete(`${API_BASE_URL}/${id}`);
};

export const updateTask = (id, task) => {
  return axios.put(`${API_BASE_URL}/${id}`, task);
};