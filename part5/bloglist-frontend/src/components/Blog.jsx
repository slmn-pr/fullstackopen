import { Link } from "react-router-dom";

const blogStyle = {
  paddingTop: 10,
  paddingLeft: 2,
};

export default function Blog({ blog }) {
  return (
    <div style={blogStyle} className="blog-item">
      <div className="blog-header">
        <Link to={`/blogs/${blog.id}`}>
          {blog.title} {blog.author}
        </Link>
      </div>
    </div>
  );
}
