import mongoose, { Schema, models, model } from 'mongoose';

export interface IInstagramPost {
  url: string;
  title: string;
  thumbnail: string;
  order: number;
  published: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const InstagramPostSchema = new Schema<IInstagramPost>(
  {
    url: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    thumbnail: { type: String, default: '', trim: true },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
);

InstagramPostSchema.index({ published: 1, order: 1, createdAt: -1 });

export default (models.InstagramPost as mongoose.Model<IInstagramPost>) ||
  model<IInstagramPost>('InstagramPost', InstagramPostSchema);
