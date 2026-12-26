import api from "./client";

export async function getPostComments(postId) {
  const { data } = await api.get(`/posts/${postId}/comments`);
  return data;
}

export async function createComment(postId, payload) {
  const { data } = await api.post(`/posts/${postId}/comments`, payload);
  return data;
}

export async function updateComment(postId, commentId, payload) {
  const { data } = await api.put(`/posts/${postId}/comments/${commentId}`, payload);
  return data;
}

export async function deleteComment(postId, commentId) {
  const { data } = await api.delete(`/posts/${postId}/comments/${commentId}`);
  return data;
}