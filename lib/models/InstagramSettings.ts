import mongoose, { Schema, models, model } from 'mongoose';

export interface IInstagramSettings {
  key: 'instagram';
  handle: string;
  profileUrl: string;
  seeded: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const InstagramSettingsSchema = new Schema<IInstagramSettings>(
  {
    key: { type: String, required: true, unique: true, default: 'instagram' },
    handle: { type: String, required: true, trim: true, default: '@dr.divya.singh__' },
    profileUrl: {
      type: String,
      required: true,
      trim: true,
      default: 'https://www.instagram.com/dr.divya.singh__/',
    },
    seeded: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export default (models.InstagramSettings as mongoose.Model<IInstagramSettings>) ||
  model<IInstagramSettings>('InstagramSettings', InstagramSettingsSchema);
