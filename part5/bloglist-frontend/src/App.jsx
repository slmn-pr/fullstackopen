import { useState } from "react";

import LoginForm from "./components/LoginForm";
import Blog from "./components/Blog";

import loginService from "./services/login";
import blogService from "./services/blogs";

const App = () => {
  const [user, setUser] = useState(null);
  const [blogs, setBlogs] = useState([]);

  const handleLogin = async (credentials) => {
    try {
      const loggedInUser = await loginService.login(credentials);

      setUser(loggedInUser);

      const blogs = await blogService.getAll();
      setBlogs(blogs);
    } catch (error) {
      console.error(error);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setBlogs([]);
  };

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

      {blogs.map((blog) => (
        <Blog key={blog.id} blog={blog} />
      ))}
    </div>
  );
};

export default App;
