import { Link, useNavigate } from "react-router-dom";
import Alert from "../components/Alert";
import Blog from "../components/Blog";

export default function BlogsView({
  blogs = [],
  user,
  handleLike,
  handleDelete,
  alert,
}) {
  const navigate = useNavigate();
  const sortedBlogs = [...blogs].sort(
    (first, second) => second.likes - first.likes,
  );

  return (
    <div>
      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
        <h2>blogs</h2>
        <button onClick={() => navigate("/blogs/new")}>Create new blog</button>
      </div>

      {alert.show && (
        <Alert message={alert.message} success={alert.successful} />
      )}

      <ul style={{ marginTop: 0 }}>
        {sortedBlogs.map((blog) => (
          <li key={blog.id}>
            <Blog
              blog={blog}
              onLike={handleLike}
              onDelete={handleDelete}
              user={user}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
