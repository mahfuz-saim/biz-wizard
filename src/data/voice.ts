/**
 * Scripted "Demo voice" phrases. There is no speech recognition: tapping the mic plays a
 * short listening animation and then shows one of these fixed transcripts, rotating in order.
 */
export interface VoicePhrase {
  transcriptBn: string;
  transcriptEn: string;
  mode: "cash" | "baki";
  customerId?: string;
  items: { productId: string; qty: number }[];
  /** Optional total said aloud; the data checks confirm it matches the items. */
  statedTotal?: number;
}

export const voicePhrases: VoicePhrase[] = [
  {
    transcriptBn: "রহিম ভাই ২ কেজি চাল আর ১ লিটার তেল, বাকিতে",
    transcriptEn: "Rahim bhai, 2 kg rice and 1 litre oil, on baki",
    mode: "baki",
    customerId: "c06",
    items: [
      { productId: "rice-miniket", qty: 2 },
      { productId: "oil-soy-1l", qty: 1 },
    ],
    statedTotal: 354,
  },
  {
    transcriptBn: "করিম ভাই ৫ কেজি চাল আর ১ লিটার তেল, বাকি লিখে রাখেন",
    transcriptEn: "Karim bhai, 5 kg rice and 1 litre oil, write it as baki",
    mode: "baki",
    customerId: "c05",
    items: [
      { productId: "rice-miniket", qty: 5 },
      { productId: "oil-soy-1l", qty: 1 },
    ],
    statedTotal: 600,
  },
  {
    transcriptBn: "১ কেজি চিনি আর ২ প্যাকেট বিস্কুট, নগদ ১৭৫ টাকা",
    transcriptEn: "1 kg sugar and 2 packets of biscuits, ৳175 cash",
    mode: "cash",
    items: [
      { productId: "sugar", qty: 1 },
      { productId: "biscuit", qty: 2 },
    ],
    statedTotal: 175,
  },
];
