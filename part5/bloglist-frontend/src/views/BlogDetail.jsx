import { useParams } from "react-router-dom";

export default function BlogDetailsView({ blogs, user, onLike }) {
  const { id } = useParams();

  const blog = blogs.find((blog) => blog.id === id);

  if (!blog) {
    return <p>Blog not found</p>;
  }

  return (
    <div>
      <h2>{blog.title}</h2>

      <p>
        <a href={blog.url} target="_blank" rel="noreferrer">
          {blog.url}
        </a>
      </p>

      <p>{blog.likes} likes</p>

      {user && <button onClick={() => onLike(blog)}>Like</button>}

      <p>Added by {blog.user?.name ?? "-"}</p>
    </div>
  );
}
