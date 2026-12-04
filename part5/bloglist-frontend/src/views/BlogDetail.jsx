import { useParams } from "react-router-dom";
import Alert from "../components/Alert";
import {
  Button,
  Chip,
  Divider,
  Link,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

export default function BlogDetailsView({
  blogs,
  user,
  onLike,
  onDelete,
  alert,
}) {
  const { id } = useParams();

  const blog = blogs.find((blog) => blog.id === id);

  if (!blog) {
    return <p>Blog not found</p>;
  }

  return (
    <>
      {alert.show && (
        <Alert message={alert.message} success={alert.successful} />
      )}

      <Paper
        component="article"
        elevation={0}
        sx={{
          maxWidth: 760,
          mx: "auto",
          p: { xs: 2.5, sm: 4 },
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
        }}
      >
        <Stack spacing={2.5}>
          <Typography component="h1" variant="h4" fontWeight={700}>
            {blog.title}
          </Typography>

          <Link
            href={blog.url}
            target="_blank"
            rel="noreferrer"
            underline="hover"
            sx={{ overflowWrap: "anywhere" }}
          >
            {blog.url}
          </Link>

          <Divider />

          <Stack
            direction={{ xs: "column", sm: "row" }}
            alignItems={{ xs: "flex-start", sm: "center" }}
            justifyContent="space-between"
            spacing={2}
          >
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Chip
                label={`${blog.likes} likes`}
                color="primary"
                variant="outlined"
              />
              <Typography variant="body2" color="text.secondary">
                Added by {blog.user?.name ?? "-"}
              </Typography>
            </Stack>

            {user && (
              <Stack direction="row" spacing={1}>
                <Button
                  onClick={() => onLike(blog)}
                  variant="contained"
                  size="small"
                >
                  Like
                </Button>
                {blog.user?.username === user.username && (
                  <Button
                    onClick={() => onDelete(blog)}
                    variant="outlined"
                    color="error"
                    size="small"
                  >
                    Delete
                  </Button>
                )}
              </Stack>
            )}
          </Stack>
        </Stack>
      </Paper>
    </>
  );
}
