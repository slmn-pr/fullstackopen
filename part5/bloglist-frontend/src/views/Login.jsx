import LoginForm from "../components/LoginForm";

export default function LoginView({ handleLogin, alert }) {
  return <LoginForm onLogin={handleLogin} alert={alert} />;
}
