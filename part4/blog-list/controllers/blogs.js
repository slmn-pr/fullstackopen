const blogRouter = require("express").Router();
const Blog = require("../models/blog");
const { userExtractor } = require("../utils/middleware");

// Get all blogs
blogRouter.get("/", async (request, response) => {
  const blogs = await Blog.find({}).populate("user", { username: 1, name: 1 });
  return response.json(blogs);
});

// Create a new blog
blogRouter.post("/", userExtractor, async (request, response) => {
  const { title, url } = request.body;

  if (!title) {
    return response.status(400).json({
      error: "Title is missing!",
    });
  }

  if (!url) {
    return response.status(400).json({
      error: "Url is missing!",
    });
  }

  const newBlog = {
    ...request.body,
    user: request.user._id,
  };

  const blog = new Blog(newBlog);

  const result = await blog.save();

  await result.populate("user", {
    username: 1,
    name: 1,
  });

  request.user.blogs = request.user.blogs.concat(result._id);

  await request.user.save();

  return response.status(201).json(result);
});

// Delete a blog
blogRouter.delete("/:id", userExtractor, async (request, response) => {
  const blog = await Blog.findById(request.params.id);

  if (!blog) {
    return response.status(404).json({
      error: "Blog not found",
    });
  }

  if (blog.user.toString() !== request.user._id.toString()) {
    return response.status(403).json({
      error: "You are not allowed to delete this blog",
    });
  }

  await Blog.findByIdAndDelete(request.params.id);

  request.user.blogs = request.user.blogs.filter(
    (blogId) => blogId.toString() !== request.params.id,
  );

  await request.user.save();

  return response.status(204).end();
});

// update a blog
blogRouter.put("/:id", userExtractor, async (request, response) => {
  const blog = await Blog.findById(request.params.id);

  if (!blog) {
    return response.status(404).json({
      error: "Blog not found",
    });
  }

  if (!blog.user || blog.user.toString() !== request.user._id.toString()) {
    return response.status(403).json({
      error: "You are not allowed to update this blog",
    });
  }
  const updatedBlog = await Blog.findByIdAndUpdate(
    request.params.id,
    request.body,
    {
      returnDocument: "after",
    },
  ).populate("user", {
    username: 1,
    name: 1,
  });

  if (!updatedBlog)
    return response.status(404).json({ error: "Blog not found!" });

  return response.status(200).json(updatedBlog);
});

module.exports = blogRouter;
