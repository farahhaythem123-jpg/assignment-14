export const ENDPOINTS = {
  posts: {
    byId: (id) => `/posts/${id}`,
  },
  comments: {
    byPost: (postId) => `/posts/${postId}/comments`,
    byId: (commentId) => `/comments/${commentId}`,
    byPostAndId: (postId, commentId) => `/posts/${postId}/comments/${commentId}`,
  },
};