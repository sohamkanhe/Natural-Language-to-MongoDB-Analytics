import "dotenv/config";
import app from "./app.js";
import { connectDatabase } from "./config/database.js";
import { seedSampleData } from "./utils/seedSampleData.js";

const port = Number(process.env.PORT || 5000);
await connectDatabase();
await seedSampleData();
app.listen(port, () => console.log(`MongoLens API listening on port ${port}`));
