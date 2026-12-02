import { useEffect, useState } from "react";

import LoginForm from "./components/LoginForm";
import Blog from "./components/Blog";
import BlogForm from "./components/BlogForm";

import loginService from "./services/login";
import blogService from "./services/blogs";
import { LOGGED_IN_LOCAL_STORAGE_KEY } from "./utils/api";
import Alert from "./components/Alert";

const App = () => {
  const [user, setUser] = useState(() => {
    const loggedInUser = window.localStorage.getItem(
      LOGGED_IN_LOCAL_STORAGE_KEY,
    );

    return loggedInUser ? JSON.parse(loggedInUser) : null;
  });
  const [blogs, setBlogs] = useState([]);
  const [alert, setAlert] = useState({
    show: false,
    message: "",
    successful: false,
  });

  const sortedBlogs = [...blogs].sort(
    (first, second) => second.likes - first.likes,
  );
  const handleLogin = async (credentials) => {
    try {
      const loggedInUser = await loginService.login(credentials);

      window.localStorage.setItem(
        LOGGED_IN_LOCAL_STORAGE_KEY,
        JSON.stringify(loggedInUser),
      );

      setUser(loggedInUser);

      setAlert({
        show: false,
        message: "",
        successful: false,
      });
    } catch (error) {
      setAlert({
        show: true,
        message: error.response?.data?.error ?? "Login failed",
        successful: false,
      });

      throw error;
    }
  };

  const handleLogout = () => {
    window.localStorage.removeItem(LOGGED_IN_LOCAL_STORAGE_KEY);

    setUser(null);
    setBlogs([]);
  };

  const handleCreateBlog = async (blog) => {
    try {
      const createdBlog = await blogService.create(blog);

      setBlogs((prev) => prev.concat(createdBlog));
      setAlert({
        show: true,
        message: `Blog "${createdBlog.title}" created successfully`,
        successful: true,
      });
    } catch (error) {
      console.error("[handleCreateBlog] error:", error);

      setAlert({
        show: true,
        message: error.response?.data?.error ?? "Creating blog failed",
        successful: false,
      });

      throw error;
    }
  };

  const handleLike = async (blog) => {
    const updatedBlog = {
      ...blog,
      likes: blog.likes + 1,
    };
    try {
      const returnedBlog = await blogService.update(blog.id, updatedBlog);

      setBlogs((prevBlogs) =>
        prevBlogs.map((b) =>
          b.id === returnedBlog.id
            ? { ...b, ...returnedBlog, user: b.user }
            : b,
        ),
      );

      setAlert({
        show: true,
        successful: true,
        message: "Post liked successfully!",
      });
    } catch (error) {
      setAlert({
        show: true,
        successful: false,
        message: error.response?.data?.error ?? "Like failed!",
      });
    }
  };

  const handleDelete = async (blog) => {
    const confirmed = window.confirm(
      `Remove blog "${blog.title}" by ${blog.author}?`,
    );

    if (!confirmed) return;

    try {
      await blogService.remove(blog.id);

      setBlogs((prevBlogs) => prevBlogs.filter((b) => b.id !== blog.id));

      setAlert({
        show: true,
        successful: true,
        message: "Post deleted successfully!",
      });
    } catch (error) {
      setAlert({
        show: true,
        successful: false,
        message: error.response?.data?.error ?? "Delete post failed!",
      });
    }
  };

  useEffect(() => {
    const fetchBlogs = async () => {
      if (!user) return;
      const blogs = await blogService.getAll();
      setBlogs(blogs);
    };

    fetchBlogs();
  }, [user]);

  // Alert auto dismiss
  useEffect(() => {
    if (!alert.show) return;

    const timeoutId = setTimeout(() => {
      setAlert({
        show: false,
        message: "",
        successful: false,
      });
    }, 5000);

    return () => clearTimeout(timeoutId);
  }, [alert]);

  if (user === null) {
    return <LoginForm onLogin={handleLogin} alert={alert} />;
  }

  return (
    <div>
      <h2>blogs</h2>

      {alert.show && (
        <Alert message={alert.message} success={alert.successful} />
      )}

      <p>
        {user.name} logged in
        <button onClick={handleLogout}>Logout</button>
      </p>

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
};

export default App;
