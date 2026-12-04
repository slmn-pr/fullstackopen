import Alert from "../components/Alert";
import Blog from "../components/Blog";
import BlogForm from "../components/BlogForm";

export default function BlogsView({
  blogs = [],
  user,
  handleCreateBlog,
  handleLike,
  handleDelete,
  alert,
}) {
  const sortedBlogs = [...blogs].sort(
    (first, second) => second.likes - first.likes,
  );

  return (
    <div>
      <h2>blogs</h2>

      {alert.show && (
        <Alert message={alert.message} success={alert.successful} />
      )}

      <BlogForm onCreate={handleCreateBlog} />

      {sortedBlogs.map((blog) => (
        <Blog
          key={blog.id}
          blog={blog}
          onLike={handleLike}
          onDelete={handleDelete}
          user={user}
        />
      ))}
    </div>
  );
}
