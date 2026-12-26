import api from "./client";

export async function getAllPosts(page = 1, limit = 20) {
  const { data } = await api.get(`/posts?page=${page}&limit=${limit}`);
  return data;
}

export async function getPostById(postId) {
  const { data } = await api.get(`/posts/${postId}`);
  return data;
}

export async function createPost(payload) {
  const isFormData = payload instanceof FormData;
  const { data } = await api.post("/posts", payload, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
  });
  return data;
}

export async function updatePost(postId, payload) {
  const { data } = await api.put(`/posts/${postId}`, payload);
  return data;
}

export async function deletePost(postId) {
  const { data } = await api.delete(`/posts/${postId}`);
  return data;
}