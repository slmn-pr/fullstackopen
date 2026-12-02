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

  const [addNew, setAddNew] = useState(false);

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
      setAddNew(false);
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

      {addNew ? (
        <BlogForm
          onCreate={handleCreateBlog}
          onCancel={() => setAddNew(false)}
        />
      ) : (
        <button onClick={() => setAddNew(true)}>Create new blog</button>
      )}

      {!addNew && blogs.map((blog) => <Blog key={blog.id} blog={blog} />)}
    </div>
  );
};

export default App;
