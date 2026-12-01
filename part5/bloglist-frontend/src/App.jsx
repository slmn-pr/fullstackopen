import { useEffect, useState } from "react";

import LoginForm from "./components/LoginForm";
import Blog from "./components/Blog";
import BlogForm from "./components/BlogForm";

import loginService from "./services/login";
import blogService from "./services/blogs";
import { LOGGED_IN_LOCAL_STORAGE_KEY } from "./utils/api";

const App = () => {
  const [user, setUser] = useState(() => {
    const loggedInUser = window.localStorage.getItem(
      LOGGED_IN_LOCAL_STORAGE_KEY,
    );

    return loggedInUser ? JSON.parse(loggedInUser) : null;
  });
  const [blogs, setBlogs] = useState([]);

  const handleLogin = async (credentials) => {
    try {
      const loggedInUser = await loginService.login(credentials);

      window.localStorage.setItem(
        LOGGED_IN_LOCAL_STORAGE_KEY,
        JSON.stringify(loggedInUser),
      );

      setUser(loggedInUser);
    } catch (error) {
      console.error(error);
    }
  };

  const handleLogout = () => {
    window.localStorage.removeItem(LOGGED_IN_LOCAL_STORAGE_KEY);

    setUser(null);
    setBlogs([]);
  };

  const handleCreateBlog = async (blog) => {
    const createdBlog = await blogService.create(blog);

    setBlogs((prev) => prev.concat(createdBlog));
  };

  useEffect(() => {
    const fetchBlogs = async () => {
      if (!user) return;
      const blogs = await blogService.getAll();
      setBlogs(blogs);
    };

    fetchBlogs();
  }, [user]);

  if (user === null) {
    return <LoginForm onLogin={handleLogin} />;
  }

  return (
    <div>
      <h2>blogs</h2>

      <p>
        {user.name} logged in
        <button onClick={handleLogout}>Logout</button>
      </p>

      <BlogForm onCreate={handleCreateBlog} />

      {blogs.map((blog) => (
        <Blog key={blog.id} blog={blog} />
      ))}
    </div>
  );
};

export default App;
