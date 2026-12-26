import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { extractErrorMessage } from "../api/client";
import { ENDPOINTS } from "../api/endpoints";

function getCommentId(comment) {
  return comment?._id || comment?.id || null;
}

function getCommentText(comment) {
  return comment?.content ?? comment?.body ?? comment?.text ?? "";
}

export default function PostDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const [editingPost, setEditingPost] = useState(false);
  const [postBodyDraft, setPostBodyDraft] = useState("");

  const [editingCommentId, setEditingCommentId] = useState(null);
  const [commentDraft, setCommentDraft] = useState("");
  const [savingCommentId, setSavingCommentId] = useState(null);

  function showTopNotification(type, message) {
    setToast({ type, message });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3500);
  }

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  async function fetchComments(postData) {
    try {
      const res = await api.get(ENDPOINTS.comments.byPost(id));
      const list =
        res?.data?.comments ||
        res?.data?.data?.comments ||
        (Array.isArray(res?.data?.data) ? res.data.data : null) ||
        (Array.isArray(res?.data) ? res.data : null);

      if (Array.isArray(list)) {
        setComments(list);
        return list;
      }
    } catch {
      // Fallback to post payload comments / topComment
    }

    if (Array.isArray(postData?.comments) && postData.comments.length) {
      setComments(postData.comments);
      return postData.comments;
    }

    if (postData?.topComment) {
      setComments([postData.topComment]);
      return [postData.topComment];
    }

    setComments([]);
    return [];
  }

  async function fetchPost() {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(ENDPOINTS.posts.byId(id));
      const data =
        res?.data?.post ||
        res?.data?.data?.post ||
        res?.data?.data ||
        res?.data ||
        null;
      setPost(data);
      setPostBodyDraft(data?.body || "");
      await fetchComments(data);
    } catch (err) {
      const msg = extractErrorMessage(err);
      setError(msg);
      showTopNotification("danger", msg);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchPost();
  }, [id]);

  async function handleUpdatePost(e) {
    e.preventDefault();
    const text = postBodyDraft.trim();
    if (!text) return;

    setError("");
    try {
      await api.put(ENDPOINTS.posts.byId(id), { body: text });
      setEditingPost(false);
      await fetchPost();
      showTopNotification("success", "Post updated successfully.");
    } catch (err) {
      const msg = extractErrorMessage(err);
      setError(msg);
      showTopNotification("danger", msg);
    }
  }

  async function handleDeletePost() {
    setError("");
    try {
      await api.delete(ENDPOINTS.posts.byId(id));
      showTopNotification("success", "Post deleted successfully.");
      navigate("/", { replace: true });
    } catch (err) {
      const status = err?.response?.status;
      const msg =
        status === 401 || status === 403
          ? "You are not allowed to delete this post."
          : extractErrorMessage(err);
      setError(msg);
      showTopNotification("danger", msg);
    }
  }

  async function handleAddComment(e) {
    e.preventDefault();
    const text = commentText.trim();
    if (!text) return;

    setSubmitting(true);
    setError("");
    try {
      const res = await api.post(ENDPOINTS.comments.byPost(id), {
        content: text,
      });
      const created =
        res?.data?.comment ||
        res?.data?.data?.comment ||
        res?.data?.data ||
        res?.data || {
          _id: `tmp_${Date.now()}`,
          content: text,
        };

      const normalized = {
        ...created,
        _id: getCommentId(created) || `tmp_${Date.now()}`,
        content: getCommentText(created) || text,
      };

      setCommentText("");
      setComments((prev) => [normalized, ...prev]);
      setPost((prev) =>
        prev
          ? {
              ...prev,
              commentsCount:
                (prev.commentsCount ?? prev.comments?.length ?? 0) + 1,
            }
          : prev
      );
      showTopNotification("success", "Comment added successfully.");
      await fetchComments(post);
    } catch (err) {
      const msg = extractErrorMessage(err);
      setError(msg);
      showTopNotification("danger", msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpdateComment(commentId) {
    const text = commentDraft.trim();
    if (!text || !commentId) return;

    setError("");
    setSavingCommentId(commentId);

    const targets = [
      ENDPOINTS.comments.byPostAndId(id, commentId),
      ENDPOINTS.comments.byId(commentId),
    ];

    try {
      let res = null;
      let lastErr = null;

      for (const url of targets) {
        try {
          res = await api.put(url, { content: text });
          break;
        } catch (err) {
          const status = err?.response?.status;
          if (status === 401 || status === 403) throw err;
          if (status === 404 || status === 405) {
            try {
              res = await api.patch(url, { content: text });
              break;
            } catch (patchErr) {
              lastErr = patchErr;
              const pStatus = patchErr?.response?.status;
              if (pStatus === 401 || pStatus === 403) throw patchErr;
            }
          } else {
            lastErr = err;
          }
        }
      }

      if (!res) throw lastErr;

      const updatedPayload =
        res?.data?.comment || res?.data?.data?.comment || res?.data?.data || {};

      setComments((prev) =>
        prev.map((c) => {
          if (getCommentId(c) !== commentId) return c;
          return {
            ...c,
            ...updatedPayload,
            content: getCommentText(updatedPayload) || text,
          };
        })
      );

      setEditingCommentId(null);
      setCommentDraft("");
      showTopNotification("success", "Comment updated successfully.");
      await fetchComments(post);
    } catch (err) {
      const status = err?.response?.status;
      const msg =
        status === 401 || status === 403
          ? "You are not allowed to update this comment."
          : extractErrorMessage(err);
      setError(msg);
      showTopNotification("danger", msg);
    } finally {
      setSavingCommentId(null);
    }
  }

  async function handleDeleteComment(commentId) {
    if (!commentId) return;
    setError("");

    const targets = [
      ENDPOINTS.comments.byPostAndId(id, commentId),
      ENDPOINTS.comments.byId(commentId),
    ];

    try {
      let deleted = false;
      let lastErr = null;

      for (const url of targets) {
        try {
          await api.delete(url);
          deleted = true;
          break;
        } catch (err) {
          lastErr = err;
          const status = err?.response?.status;
          if (status === 401 || status === 403) throw err;
          if (status !== 404 && status !== 405) break;
        }
      }

      if (!deleted) throw lastErr;

      setComments((prev) => prev.filter((c) => getCommentId(c) !== commentId));
      setPost((prev) =>
        prev
          ? {
              ...prev,
              commentsCount: Math.max(
                0,
                (prev.commentsCount ?? prev.comments?.length ?? 1) - 1
              ),
            }
          : prev
      );
      showTopNotification("success", "Comment deleted successfully.");
      await fetchComments(post);
    } catch (err) {
      const status = err?.response?.status;
      const msg =
        status === 401 || status === 403
          ? "You are not allowed to delete this comment."
          : extractErrorMessage(err);
      setError(msg);
      showTopNotification("danger", msg);
    }
  }

  if (loading) {
    return <div className="text-center mt-5">Loading post...</div>;
  }

  if (error && !post) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">{error}</div>
        <Link to="/" className="btn btn-secondary btn-sm">
          Back to Feed
        </Link>
      </div>
    );
  }

  const totalComments = post?.commentsCount ?? comments.length;

  return (
    <div className="container mt-4 position-relative">
      {toast && (
        <div
          className={`alert alert-${toast.type} shadow-sm border-0 rounded-3 py-2 px-3 position-fixed top-0 start-50 translate-middle-x mt-3`}
          style={{ zIndex: 1080, minWidth: "280px", textAlign: "center" }}
          role="alert"
        >
          {toast.message}
        </div>
      )}

      <div className="mb-3">
        <Link to="/" className="btn btn-outline-secondary btn-sm">
          ← Back to Feed
        </Link>
      </div>

      {error && <div className="alert alert-danger py-2">{error}</div>}

      <div className="card shadow-sm border-0 rounded-4 p-4 mb-4">
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div>
            <h5 className="fw-bold mb-0">{post?.user?.name || "User"}</h5>
            <small className="text-muted">
              {post?.createdAt ? new Date(post.createdAt).toLocaleString() : ""}
            </small>
          </div>
          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={() => {
                setEditingPost((v) => !v);
                setPostBodyDraft(post?.body || "");
              }}
            >
              {editingPost ? "Cancel" : "Edit"}
            </button>
            <button
              type="button"
              className="btn btn-outline-danger btn-sm"
              onClick={handleDeletePost}
            >
              Delete Post
            </button>
          </div>
        </div>

        {editingPost ? (
          <form onSubmit={handleUpdatePost} className="mb-3">
            <textarea
              className="form-control mb-2"
              rows={3}
              value={postBodyDraft}
              onChange={(e) => setPostBodyDraft(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm">
              Save Changes
            </button>
          </form>
        ) : (
          post?.body && <p className="mb-3">{post.body}</p>
        )}

        {post?.image && (
          <img
            src={post.image}
            alt="Post"
            className="img-fluid rounded-3 mb-3"
          />
        )}
      </div>

      <div className="card shadow-sm border-0 rounded-4 p-4">
        <h6 className="fw-bold mb-3">Comments ({totalComments})</h6>

        <form onSubmit={handleAddComment} className="d-flex gap-2 mb-4">
          <input
            type="text"
            className="form-control"
            placeholder="Write a comment..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Posting..." : "Send"}
          </button>
        </form>

        {comments.length === 0 ? (
          <p className="text-muted small mb-0">No comments yet.</p>
        ) : (
          <div className="d-flex flex-column gap-2">
            {comments.map((c, idx) => {
              const cid = getCommentId(c);
              const isEditing = editingCommentId === cid;
              const isSaving = savingCommentId === cid;

              return (
                <div
                  key={cid || idx}
                  className="border rounded-3 p-3 d-flex flex-column gap-2"
                >
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="fw-semibold small">
                      {c?.commentCreator?.name || c?.user?.name || "User"}
                    </div>
                    {cid && (
                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-outline-secondary btn-sm py-0 px-2"
                          onClick={() => {
                            if (isEditing) {
                              setEditingCommentId(null);
                              setCommentDraft("");
                            } else {
                              setEditingCommentId(cid);
                              setCommentDraft(getCommentText(c));
                            }
                          }}
                        >
                          {isEditing ? "Cancel" : "Edit"}
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm py-0 px-2"
                          onClick={() => handleDeleteComment(cid)}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>

                  {isEditing ? (
                    <div className="d-flex gap-2">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={commentDraft}
                        onChange={(e) => setCommentDraft(e.target.value)}
                      />
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={isSaving}
                        onClick={() => handleUpdateComment(cid)}
                      >
                        {isSaving ? "Saving..." : "Save"}
                      </button>
                    </div>
                  ) : (
                    <div className="small">{getCommentText(c)}</div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}