import axios from "axios";
import { getAccessToken } from "../utils/api";
const baseUrl = "/api/blogs";

const getAll = async () => {
  const response = await axios.get(baseUrl);
  return response.data;
};

const create = async (blog) => {
  const authToken = getAccessToken();

  const config = {
    headers: {
      Authorization: `Bearer ${authToken}`,
    },
  };
  const response = await axios.post(baseUrl, blog, config);
  return response.data;
};

const update = async (id, blog) => {
  const authToken = getAccessToken();
  const config = {
    headers: {
      Authorization: `Bearer ${authToken}`,
    },
  };
  const response = await axios.put(`${baseUrl}/${id}`, blog, config);

  return response.data;
};

const remove = async (id) => {
  const authToken = getAccessToken();
  const config = {
    headers: {
      Authorization: `Bearer ${authToken}`,
    },
  };
  const response = await axios.delete(`${baseUrl}/${id}`, config);

  return response.data;
};

export default { getAll, create, update, remove };
