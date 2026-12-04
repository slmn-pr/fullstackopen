import BlogForm from "../components/BlogForm";
import Alert from "../components/Alert";

export default function CreateBlogView({ onCreate, alert }) {
  return (
    <div>
      <h2>Create new</h2>

      {alert.show && (
        <Alert message={alert.message} success={alert.successful} />
      )}

      <BlogForm onCreate={onCreate} />
    </div>
  );
}
