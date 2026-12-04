import { Link } from "react-router-dom";
import { Paper, Typography } from "@mui/material";

export default function Blog({ blog }) {
  return (
    <Paper
      elevation={0}
      sx={{
        px: 2,
        py: 1.5,
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
      }}
    >
      <Typography component="div" fontWeight={600}>
        <Link
          to={`/blogs/${blog.id}`}
          style={{ color: "inherit", textDecoration: "none" }}
        >
          {blog.title} {blog.author}
        </Link>
      </Typography>
    </Paper>
  );
}
