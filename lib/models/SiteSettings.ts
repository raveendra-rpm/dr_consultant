import mongoose, { Schema, models, model } from 'mongoose';

export interface ISiteSettings {
  key: 'site';
  heroImage: string;
  doctorVideoUrl: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, required: true, unique: true, default: 'site' },
    heroImage: { type: String, trim: true, default: '/assets/dr_divya.jpeg' },
    doctorVideoUrl: { type: String, trim: true, default: '' },
  },
  { timestamps: true },
);

export default (models.SiteSettings as mongoose.Model<ISiteSettings>) ||
  model<ISiteSettings>('SiteSettings', SiteSettingsSchema);
