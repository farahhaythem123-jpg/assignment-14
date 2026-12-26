import { Link } from "react-router-dom";

export default function PostCard({ post, currentUserId, onEdit, onDelete }) {
  const postId = post._id || post.id;
  const author = post.user || post.author || {};
  const authorId = author._id || author.id || post.userId;
  const isOwner =
    currentUserId && authorId && String(currentUserId) === String(authorId);
  const bodyText = post.body || post.content || post.title || "";
  const imageUrl = post.image || post.photo;

  return (
    <div className="card border-0 shadow-sm rounded-4 mb-3">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start mb-2">
          <div>
            <div className="fw-semibold">{author.name || "User"}</div>
            <div className="text-muted small">
              {post.createdAt ? new Date(post.createdAt).toLocaleString() : ""}
            </div>
          </div>

          {isOwner && (
            <div className="d-flex gap-2">
              <button
                className="btn btn-sm btn-outline-secondary"
                onClick={() => onEdit(post)}
              >
                Edit
              </button>
              <button
                className="btn btn-sm btn-outline-danger"
                onClick={() => onDelete(postId)}
              >
                Delete
              </button>
            </div>
          )}
        </div>

        <p className="mb-3 post-body">{bodyText}</p>

        {imageUrl && (
          <img
            src={imageUrl}
            alt="Post"
            className="img-fluid rounded-3 mb-3 post-image"
          />
        )}

        <Link to={`/posts/${postId}`} className="btn btn-sm btn-light border">
          Post Details & Comments
        </Link>
      </div>
    </div>
  );
}