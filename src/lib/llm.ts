import { RunnableLambda } from "@langchain/core/runnables";
import config from "../config";
import { ChatOpenAI } from "@langchain/openai";
import { BaseLanguageModelInput } from "@langchain/core/language_models/base";
import { Embeddings, type EmbeddingsParams } from "@langchain/core/embeddings";

const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";

// fallback model setup
const fallbackChatModels = (config.openrouter_fallback_chat_models ?? "").split(",").map((model) => model.trim()).filter(Boolean);

const openRouterChatModel = new ChatOpenAI({
    model: config.openrouter_chat_model,
    apiKey: config.openrouter_api_key,
    temperature: 0.2,

    modelKwargs: {
        models: [config.openrouter_chat_model, ...fallbackChatModels],
    },
    configuration: {
        baseURL: OPENROUTER_BASE_URL,
        defaultHeaders: {
            "HTTP-Referer": config.app_url ?? "http://localhost:3000",
            "X-Title": "Blood-Bridge"
        },
    },
})

export const chatModel = RunnableLambda.from(
    async (input: BaseLanguageModelInput, options) => {
    try {
        return await openRouterChatModel.invoke(input, options);
    } catch (error) {
        throw error instanceof TypeError ? new Error(`Error invoking OpenRouter model: ${error.message}`) : error;
    }
}).withRetry({
    stopAfterAttempt: 3,
}); 

type TOpenRouterEmbeddingsResponse = {
    data: {
        index: number;
        embedding: number[];
    }[];
};

class OpenRouterEmbeddings extends Embeddings {
    private readonly model: string;
    private readonly apiKey: string;

    constructor(model: string, apiKey: string, params: EmbeddingsParams = {}){
        super(params);
        this.model = model;
        this.apiKey = apiKey;
    }
    private async embed(input: string[]){
        const response = await fetch(`${OPENROUTER_BASE_URL}/embeddings`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${this.apiKey}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                model: this.model,
                input,
                encoding_format: "float",  
            }),
        });

        if (!response.ok) {
          const body = await response.text();
          throw new Error(
            `Failed to fetch embeddings (${response.status}, model: ${this.model}): ${body}`,
          );
        }

        const result = await response.json() as TOpenRouterEmbeddingsResponse;
        return result.data.sort((a,b)=> a.index - b.index).map((item) => item.embedding);
    }

    async embedDocuments(texts: string[]): Promise<number[][]> {
        return this.caller.call(()=> this.embed(texts));
    }

    async embedQuery(texts: string): Promise<number[]> {
        const [vector] = await this.caller.call(()=> this.embed([texts]));
        if (vector === undefined) {
            throw new Error("Failed to generate embedding for query");
        }
        return vector;
    }
}

export const embedding = new OpenRouterEmbeddings(
    config.openrouter_embedding_model, config.openrouter_api_key, {maxRetries: 3}
);