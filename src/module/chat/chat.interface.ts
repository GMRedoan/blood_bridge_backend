export interface ISendChatMessagePayload {
    message: string;
    sessionId?: string;
}

export interface IChatDonor {
    id: string;
    name: string;
    city: string;
    area: string;
    bloodGroup: string;
    lastDonationDate: Date;
    totalDonations: number;
    isAvailable: boolean;
}

export interface IChatResponse {
    sessionId: string;
    answers: string;
    donors: IChatDonor[];
}