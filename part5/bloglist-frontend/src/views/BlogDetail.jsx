import { useParams } from "react-router-dom";
import Alert from "../components/Alert";

export default function BlogDetailsView({
  blogs,
  user,
  onLike,
  onDelete,
  alert,
}) {
  const { id } = useParams();

  const blog = blogs.find((blog) => blog.id === id);

  if (!blog) {
    return <p>Blog not found</p>;
  }

  return (
    <div>
      {alert.show && (
        <Alert message={alert.message} success={alert.successful} />
      )}

      <h2>{blog.title}</h2>

      <p>
        <a href={blog.url} target="_blank" rel="noreferrer">
          {blog.url}
        </a>
      </p>

      <p>{blog.likes} likes</p>

      {user && <button onClick={() => onLike(blog)}>Like</button>}

      {user && blog.user?.username === user.username && (
        <button onClick={() => onDelete(blog)}>Delete</button>
      )}

      <p>Added by {blog.user?.name ?? "-"}</p>
    </div>
  );
}
