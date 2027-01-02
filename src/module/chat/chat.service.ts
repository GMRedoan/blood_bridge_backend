const TOP_K_DONORS = 3;
const MAX_HISTORY_MESSAGES = 10;
const HISTORY_TTL_SECONDS = 60 * 60

type TStoreMessage = { role: "human" | "ai"; content: string;}

const historyKey = (sessionId: string) => `chat: session:${sessionId}`;

const getHistory = async(sessionId: string): Promise<TStoreMessage[]> => {
  const history = await redisClient.get(historyKey(sessionId));
  if (!history) return [];
  return JSON.parse(history);
};