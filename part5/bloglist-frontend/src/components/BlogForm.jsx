import { useState } from "react";
import { useNavigate } from "react-router-dom";

const BlogForm = ({ onCreate }) => {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [url, setUrl] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    await onCreate({
      title,
      author,
      url,
    });

    setTitle("");
    setAuthor("");
    setUrl("");

    navigate("/");
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>
          title
          <input
            value={title}
            onChange={({ target }) => setTitle(target.value)}
          />
        </label>
      </div>

      <div>
        <label>
          author
          <input
            value={author}
            onChange={({ target }) => setAuthor(target.value)}
          />
        </label>
      </div>

      <div>
        <label>
          url
          <input value={url} onChange={({ target }) => setUrl(target.value)} />
        </label>
      </div>

      <button type="submit">Create</button>
      <button type="button" onClick={() => navigate("/")}>
        Cancel
      </button>
    </form>
  );
};

export default BlogForm;
