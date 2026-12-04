import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Paper, Stack, TextField } from "@mui/material";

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
    <Paper
      component="form"
      onSubmit={handleSubmit}
      elevation={0}
      sx={{
        p: { xs: 2.5, sm: 4 },
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
      }}
    >
      <Stack spacing={2.5}>
        <TextField
          label="Title"
          value={title}
          onChange={({ target }) => setTitle(target.value)}
          fullWidth
        />
        <TextField
          label="Author"
          value={author}
          onChange={({ target }) => setAuthor(target.value)}
          fullWidth
        />
        <TextField
          label="URL"
          value={url}
          onChange={({ target }) => setUrl(target.value)}
          fullWidth
        />
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          <Button type="submit" variant="contained">
            Create
          </Button>
          <Button
            type="button"
            variant="outlined"
            onClick={() => navigate("/")}
          >
            Cancel
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
};

export default BlogForm;
