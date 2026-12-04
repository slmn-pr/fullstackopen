import { Link, useNavigate } from "react-router-dom";
import Alert from "../components/Alert";
import Blog from "../components/Blog";
import { Box, Button, Stack, Typography } from "@mui/material";

export default function BlogsView({
  blogs = [],
  user,
  handleLike,
  handleDelete,
  alert,
}) {
  const navigate = useNavigate();
  const sortedBlogs = [...blogs].sort(
    (first, second) => second.likes - first.likes,
  );

  return (
    <Box>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "flex-start", sm: "center" }}
        justifyContent="space-between"
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Typography component="h1" variant="h4" fontWeight={700}>
          Blogs
        </Typography>
        <Button
          onClick={() => navigate("/blogs/new")}
          variant="contained"
        >
          Create new blog
        </Button>
      </Stack>

      {alert.show && (
        <Alert message={alert.message} success={alert.successful} />
      )}

      <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0 }}>
        {sortedBlogs.map((blog) => (
          <Box component="li" key={blog.id} sx={{ mb: 1.5 }}>
            <Blog
              blog={blog}
              onLike={handleLike}
              onDelete={handleDelete}
              user={user}
            />
          </Box>
        ))}
      </Box>
    </Box>
  );
}
