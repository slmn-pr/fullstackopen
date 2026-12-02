import { useState } from "react";

const BlogForm = ({ onCreate }) => {
  const [visible, setVisible] = useState(false);

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [url, setUrl] = useState("");

  const hideWhenVisible = { display: visible ? "none" : "" };
  const showWhenVisible = { display: visible ? "" : "none" };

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

    setVisible(false);
  };

  return (
    <div>
      <div style={hideWhenVisible}>
        <button onClick={() => setVisible(true)}>Create new blog</button>
      </div>
      <div style={showWhenVisible}>
        <form onSubmit={handleSubmit}>
          <div>
            title
            <input
              value={title}
              onChange={({ target }) => setTitle(target.value)}
            />
          </div>

          <div>
            author
            <input
              value={author}
              onChange={({ target }) => setAuthor(target.value)}
            />
          </div>

          <div>
            url
            <input
              value={url}
              onChange={({ target }) => setUrl(target.value)}
            />
          </div>

          <button type="submit">Create</button>
          <button type="button" onClick={() => setVisible(false)}>
            Cancel
          </button>
        </form>
      </div>
    </div>
  );
};

export default BlogForm;
