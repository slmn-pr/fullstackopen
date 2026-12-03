import { useState } from "react";

const blogStyle = {
  paddingTop: 10,
  paddingLeft: 2,
  border: "solid",
  borderWidth: 1,
  marginBottom: 5,
};

export default function Blog({ blog, onLike, onDelete, user }) {
  const [visible, setVisible] = useState(false);

  const toggleVisibility = () => {
    setVisible((prevVisible) => !prevVisible);
  };

  return (
    <div style={blogStyle} className="blog-item">
      <div className="blog-header">
        {blog.title} {blog.author}
        <button onClick={toggleVisibility}>{visible ? "Hide" : "View"}</button>
      </div>

      {visible && (
        <div>
          <p>{blog.url}</p>
          <p>{blog.likes} likes</p>
          <p>{blog?.user?.name ?? "-"}</p>

          <button onClick={() => onLike(blog)}>Like</button>

          {blog.user?.username === user.username && (
            <button onClick={() => onDelete(blog)}>Delete</button>
          )}
        </div>
      )}
    </div>
  );
}
