import { useState } from "react";
import Alert from "./Alert";
import { Button, Paper, Stack, TextField, Typography } from "@mui/material";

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
    <Paper
      elevation={0}
      sx={{
        maxWidth: 480,
        mx: "auto",
        p: { xs: 2.5, sm: 4 },
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
      }}
    >
      <Typography component="h1" variant="h4" fontWeight={700} sx={{ mb: 3 }}>
        Log in to application
      </Typography>

      {alert.show && (
        <Alert message={alert.message} success={alert.successful} />
      )}

      <form onSubmit={handleLogin}>
        <Stack spacing={2.5}>
          <TextField
            label="Username"
            autoComplete="username"
            value={username}
            onChange={({ target }) => setUsername(target.value)}
            fullWidth
          />
          <TextField
            label="Password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={({ target }) => setPassword(target.value)}
            fullWidth
          />
          <Button type="submit" variant="contained" size="large">
            Login
          </Button>
        </Stack>
      </form>
    </Paper>
  );
};

export default LoginForm;
