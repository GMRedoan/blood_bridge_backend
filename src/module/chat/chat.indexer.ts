import { Document } from "@langchain/core/documents";
import { prisma } from "../../lib/prisma";
import { vectorStore } from "../../lib/vectorStore";

const INDEX_BATCH_SIZE = 20;

type TIndexableDonor = {
  id: string;
  name: string;
  city: string |null;
  area: string | null;
  bloodGroup: string | null;
  lastDonationDate: Date | null;
  totalDonations: number | null;
};

const indexableDonorSelect = {
  id: true,
  name: true,
  city: true,
  area: true,
  bloodGroup: true,
  lastDonationDate: true,
  totalDonations: true
} as const

export const buildDonorDocuments =(donor: TIndexableDonor) => 
    new Document({
      pageContent: [
        `Mr ${donor.name}`,
        donor.city? `city: ${donor.city}` : "",
        donor.area ? `area: ${donor.area}` : "",
        donor.bloodGroup ? `bloodGroup: ${donor.bloodGroup}` : "",
        donor.lastDonationDate
          ? `lastDonationDate: ${donor.lastDonationDate}`
          : "",
        donor.totalDonations ? `totalDonations: ${donor.totalDonations}` : "",
      ]
        .filter(Boolean)
        .join("/n"),
      metadata: { donorId: donor.id },
    });


export const upsertDonorEmbedding = async (donorId: string) => {
    const donor = await prisma.user.findUnique({
      where: { id: donorId },
      select: {
        ...indexableDonorSelect,
        isDeleted: true,
        isEmailVerified: true
      },
    });
    await vectorStore.delete({ids: [donorId]})

    if (!donor || donor.isDeleted === true || donor.isEmailVerified === false) {
      return;
    }
    await vectorStore.addDocuments([buildDonorDocuments(donor)], {ids:[donorId]})
}

export const reIndexAllDonors = async () => {
  
}