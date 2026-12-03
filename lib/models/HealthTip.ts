import mongoose, { Schema, models, model } from 'mongoose';

export interface IHealthTip {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  contentFormat?: 'markdown' | 'html';
  tag: string;
  coverImage: string;
  readMins: number;
  published: boolean;
  publishedAt?: Date;
  knownSlugs?: string[];
  seoTitle?: string;
  seoDescription?: string;
  canonicalUrl?: string;
  focusKeywords?: string[];
  featuredImageAlt?: string;
  author?: string;
  noIndex?: boolean;
  deleted?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const HealthTipSchema = new Schema<IHealthTip>({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  excerpt: { type: String, required: true },
  content: { type: String, required: true },
  contentFormat: { type: String, enum: ['markdown', 'html'] },
  tag: { type: String, required: true },
  coverImage: { type: String, default: '' },
  readMins: { type: Number, required: true, default: 4 },
  published: { type: Boolean, default: false },
  publishedAt: Date,
  knownSlugs: { type: [String], default: undefined },
  seoTitle: String,
  seoDescription: String,
  canonicalUrl: String,
  focusKeywords: { type: [String], default: [] },
  featuredImageAlt: String,
  author: String,
  noIndex: Boolean,
  deleted: Boolean,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

HealthTipSchema.index({ knownSlugs: 1 }, { unique: true, sparse: true });
HealthTipSchema.index({ published: 1, publishedAt: -1, createdAt: -1 });

export default (models.HealthTip as mongoose.Model<IHealthTip>) || model<IHealthTip>('HealthTip', HealthTipSchema);
