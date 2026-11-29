const blogRouter = require("express").Router();
const Blog = require("../models/blog");

blogRouter.get("/", async (request, response) => {
  const result = await Blog.find({});
  return response.json(result);
});

blogRouter.post("/", async (request, response) => {
  const { title, url } = request.body;

  if (!title) return response.status(400).json({ error: "Title is missing!" });
  if (!url) return response.status(400).json({ error: "Url is missing!" });

  const blog = new Blog(request.body);

  const result = await blog.save();

  if (result) return response.status(201).json(result);
});

blogRouter.delete("/:id", async (request, response) => {
  await Blog.findByIdAndDelete(request.params.id);
  return response.status(204).end();
});

blogRouter.put("/:id", async (request, response) => {
  const updatedBlog = await Blog.findByIdAndUpdate(
    request.params.id,
    request.body,
    {
      returnDocument: "after",
    },
  );

  if (!updatedBlog)
    return response.status(404).json({ error: "Blog not found!" });

  return response.status(200).json(updatedBlog);
});

module.exports = blogRouter;
