import { useEffect, useState } from "react";

import loginService from "./services/login";
import blogService from "./services/blogs";
import { LOGGED_IN_LOCAL_STORAGE_KEY } from "./utils/api";
import BlogsView from "./views/Blog";
import LoginView from "./views/Login";

import { Routes, Route, Link, Navigate, useNavigate } from "react-router-dom";
import BlogDetailsView from "./views/BlogDetail";
import CreateBlogView from "./views/CreateBlog";

const App = () => {
  const navigate = useNavigate();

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

  const handleLogin = async (credentials) => {
    try {
      const loggedInUser = await loginService.login(credentials);

      window.localStorage.setItem(
        LOGGED_IN_LOCAL_STORAGE_KEY,
        JSON.stringify(loggedInUser),
      );

      setUser(loggedInUser);
      navigate("/");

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

    navigate("/");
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

      navigate("/");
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

      navigate("/");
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

  return (
    <div>
      <nav>
        <Link to="/">Blogs</Link>{" "}
        {user ? (
          <>
            <span>{user.name} logged in</span>{" "}
            <button onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <Link to="/login">Login</Link>
        )}
      </nav>

      <Routes>
        <Route
          path="/"
          element={
            user ? (
              <BlogsView
                handleCreateBlog={handleCreateBlog}
                handleDelete={handleDelete}
                handleLike={handleLike}
                blogs={blogs}
                user={user}
                alert={alert}
              />
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/login"
          element={
            user ? (
              <Navigate to="/" />
            ) : (
              <LoginView alert={alert} handleLogin={handleLogin} />
            )
          }
        />

        <Route
          path="/blogs/:id"
          element={
            user ? (
              <BlogDetailsView
                blogs={blogs}
                user={user}
                onLike={handleLike}
                onDelete={handleDelete}
                alert={alert}
              />
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/blogs/new"
          element={
            user ? (
              <CreateBlogView onCreate={handleCreateBlog} alert={alert} />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
      </Routes>
    </div>
  );
};

export default App;
