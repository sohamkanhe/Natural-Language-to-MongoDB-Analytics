import { afterAll, beforeAll, beforeEach } from "@jest/globals";
import mongoose from "mongoose";

beforeAll(async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI must point to the isolated test database");
  }
  await mongoose.connect(process.env.MONGODB_URI);
});

beforeEach(async () => {
  await mongoose.connection.dropDatabase();
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
});
