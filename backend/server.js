// server.js
const express = require('express');
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const aiRoutes =require("./routes/aiRoutes")
const groceryRoutes = require("./routes/groceryRoutes")
const mealPlanRoutes = require("./routes/mealPlanRoutes")
const recipeRoutes = require("./routes/recipeRoutes")

const { notFound, errorHandler } = require("./middleware/errorMiddleware");
const cors = require('cors');

dotenv.config();

// ✅ Await the connection before starting the server
const startServer = async () => {
  await connectDB();
}

startServer();
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.use('/api/auth', authRoutes);
  app.use('/api/recipes',  recipeRoutes);
  app.use('/api/mealplans',  mealPlanRoutes);
  app.use('/api/grocery', groceryRoutes);
  app.use('/api/ai', aiRoutes);


  app.use(notFound);
  app.use(errorHandler);

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
