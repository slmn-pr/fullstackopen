import { useState } from "react";
import Alert from "./Alert";

const LoginForm = ({ onLogin, alert }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (event) => {
    event.preventDefault();

    try {
      await onLogin({
        username,
        password,
      });

      setUsername("");
      setPassword("");
    } catch (error) {
      console.error("[LoginForm] Login failed:", error);
    }
  };

  return (
    <div>
      <h2>Log in to application</h2>

      {alert.show && (
        <Alert message={alert.message} success={alert.successful} />
      )}

      <form onSubmit={handleLogin}>
        <div>
          <label>
            username
            <input
              value={username}
              onChange={({ target }) => setUsername(target.value)}
            />
          </label>
        </div>

        <div>
          <label>
            password
            <input
              type="password"
              value={password}
              onChange={({ target }) => setPassword(target.value)}
            />
          </label>
        </div>

        <button type="submit">Login</button>
      </form>
    </div>
  );
};

export default LoginForm;
