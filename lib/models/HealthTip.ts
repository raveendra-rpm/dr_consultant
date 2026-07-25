import mongoose, { Schema, models, model } from 'mongoose';

export interface IHealthTip {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  tag: string;
  coverImage: string;
  readMins: number;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const HealthTipSchema = new Schema<IHealthTip>({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  excerpt: { type: String, required: true },
  content: { type: String, required: true },
  tag: { type: String, required: true },
  coverImage: { type: String, required: true },
  readMins: { type: Number, required: true, default: 4 },
  published: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export default (models.HealthTip as mongoose.Model<IHealthTip>) || model<IHealthTip>('HealthTip', HealthTipSchema);
