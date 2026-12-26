import { useEffect, useState } from "react";
import { createPost, deletePost, getAllPosts, updatePost } from "../api/postsService";
import { extractErrorMessage } from "../api/client";
import PostCard from "../components/PostCard";

export default function HomePage() {
  const [posts, setPosts] = useState([]);
  const [body, setBody] = useState("");
  const [editingPost, setEditingPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const savedUser = JSON.parse(localStorage.getItem("topost__user") || "null");
  const currentUserId = savedUser?._id || savedUser?.id;

  async function loadPosts() {
    setError("");
    setLoading(true);
    try {
      const res = await getAllPosts();
      const list = res?.data?.posts || res?.data || res?.posts || [];
      setPosts(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPosts();
  }, []);

  async function handleCreateOrUpdate(e) {
    e.preventDefault();
    if (!body.trim()) return;

    setSubmitting(true);
    setError("");
    try {
      if (editingPost) {
        const id = editingPost._id || editingPost.id;
        await updatePost(id, { body });
        setEditingPost(null);
      } else {
        await createPost({ body });
      }
      setBody("");
      await loadPosts();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(postId) {
    if (!window.confirm("Are you sure you want to delete this post?")) return;

    try {
      await deletePost(postId);
      setPosts((prev) => prev.filter((p) => (p._id || p.id) !== postId));
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }

  function handleStartEdit(post) {
    setEditingPost(post);
    setBody(post.body || post.content || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="row justify-content-center">
      <div className="col-lg-7">
        <div className="card border-0 shadow-sm rounded-4 mb-4">
          <div className="card-body">
            <h5 className="fw-bold mb-3">
              {editingPost ? "Edit Post" : "Create New Post"}
            </h5>

            <form onSubmit={handleCreateOrUpdate}>
              <textarea
                className="form-control mb-3"
                rows="3"
                placeholder="Write a new post..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />

              <div className="d-flex gap-2">
                <button className="btn btn-primary" disabled={submitting}>
                  {submitting
                    ? "Saving..."
                    : editingPost
                    ? "Save Changes"
                    : "Publish Post"}
                </button>

                {editingPost && (
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => {
                      setEditingPost(null);
                      setBody("");
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" />
          </div>
        ) : posts.length === 0 ? (
          <div className="alert alert-light border text-center">No posts yet.</div>
        ) : (
          posts.map((post) => (
            <PostCard
              key={post._id || post.id}
              post={post}
              currentUserId={currentUserId}
              onEdit={handleStartEdit}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>
    </div>
  );
}