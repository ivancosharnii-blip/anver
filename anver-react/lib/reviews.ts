export type Review = {
  id: string;
  name: string;
  city?: string;
  textRu: string;
  textRo: string;
  date?: string;
};

export const reviews: Review[] = [];
