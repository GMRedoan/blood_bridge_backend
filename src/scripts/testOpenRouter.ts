import { chatModel, embedding } from "../lib/llm";

const main = async () => {
  const vector = await embedding.embedQuery("Donor with B+ blood group");

  console.log("Embedding dimension:", vector.length);
  console.log("First 5 numbers:", vector.slice(0, 5));

  const reply = await chatModel.invoke([
    {
      role: "system",
      content: `You are the assistant for Blood Bridge, a blood donation app. Help users with blood requests, donor eligibility and how to use the app. Keep replies short. If you don't know something about the app, say so.`,
    },
    {
      role: "user",
      content: "Hello, I am from Blood Bridge. What can you do?",
    },
  ]);
  console.log("Chat model reply:", reply.content);
};

main().catch((error) => {
  console.error("Error in main:", error);
  process.exit(1);
});
