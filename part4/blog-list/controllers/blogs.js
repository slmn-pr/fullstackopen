const blogRouter = require("express").Router();
const Blog = require("../models/blog");
const User = require("../models/users");

// Get all blogs
blogRouter.get("/", async (request, response) => {
  const blogs = await Blog.find({}).populate("user", { username: 1, name: 1 });
  return response.json(blogs);
});

// Create a new blog
blogRouter.post("/", async (request, response) => {
  const { title, url } = request.body;

  if (!title) return response.status(400).json({ error: "Title is missing!" });
  if (!url) return response.status(400).json({ error: "Url is missing!" });

  const defaultUser = await User.findOne();
  if (!defaultUser)
    return response
      .status(500)
      .json({ error: "There is no user to assign blog to it" });

  const newBlog = {
    ...request.body,
    user: defaultUser._id,
  };

  const blog = new Blog(newBlog);

  const result = await blog.save();
  defaultUser.blogs = defaultUser.blogs.concat(result._id);
  await defaultUser.save();

  return response.status(201).json(result);
});

// Delete a blog
blogRouter.delete("/:id", async (request, response) => {
  await Blog.findByIdAndDelete(request.params.id);
  return response.status(204).end();
});

// Get a blog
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
