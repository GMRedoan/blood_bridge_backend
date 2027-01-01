import pg from "pg";
import config from "../config";
import { PGVectorStore } from "@langchain/pgvector";
import { embedding } from "./llm";

const vectorPool = new pg.Pool({
  connectionString: config.database_url,
  idleTimeoutMillis: 10_000,
  keepAlive: true,
});

vectorPool.on("error", (err) => {
  console.error("Unexpected error on idle client", err.message);
  process.exit(-1);
});

export const vectorStore = new PGVectorStore(embedding, {
  pool: vectorPool,
  tableName: "donor_embeddings",
  columns: {
    idColumnName: "id",
    vectorColumnName: "embedding",
    contentColumnName: "content",
    metadataColumnName: "metadata",
  },
  distanceStrategy: "cosine",
});  