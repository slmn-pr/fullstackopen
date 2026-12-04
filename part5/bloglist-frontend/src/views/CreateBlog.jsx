import BlogForm from "../components/BlogForm";
import Alert from "../components/Alert";
import { Box, Typography } from "@mui/material";

export default function CreateBlogView({ onCreate, alert }) {
  return (
    <Box sx={{ maxWidth: 640, mx: "auto" }}>
      <Typography component="h1" variant="h4" fontWeight={700} sx={{ mb: 3 }}>
        Create new blog
      </Typography>

      {alert.show && (
        <Alert message={alert.message} success={alert.successful} />
      )}

      <BlogForm onCreate={onCreate} />
    </Box>
  );
}
