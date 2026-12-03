import { connectDB } from './mongodb';
import InstagramPost from './models/InstagramPost';
import InstagramSettings from './models/InstagramSettings';

export type PublicInstagramPost = {
  _id: string;
  url: string;
  title: string;
  thumbnail: string;
  order: number;
  published: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type PublicInstagramSettings = {
  handle: string;
  profileUrl: string;
};

export type InstagramSectionData = {
  settings: PublicInstagramSettings;
  posts: PublicInstagramPost[];
};

export const DEFAULT_INSTAGRAM_SETTINGS: PublicInstagramSettings = {
  handle: '@dr.divya.singh__',
  profileUrl: 'https://www.instagram.com/dr.divya.singh__/',
};

export const DEFAULT_INSTAGRAM_POSTS: Omit<PublicInstagramPost, '_id'>[] = [
  {
    url: 'https://www.instagram.com/reel/DgZ4DmlSqR6/',
    title: 'Extra Cheese and Scrub Life',
    thumbnail: '/images/instagram/DgZ4DmlSqR6.jpg',
    order: 0,
    published: true,
  },
  {
    url: 'https://www.instagram.com/reel/Df92aShyOMW/',
    title: 'Gracefully in My Own Element',
    thumbnail: '/images/instagram/Df92aShyOMW.jpg',
    order: 1,
    published: true,
  },
  {
    url: 'https://www.instagram.com/reel/DcS1eFjRdcU/',
    title: 'Welcoming a Baby Boy',
    thumbnail: '/images/instagram/DcS1eFjRdcU.jpg',
    order: 2,
    published: true,
  },
  {
    url: 'https://www.instagram.com/reel/DcQ3z19RoME/',
    title: 'Parents Meeting Their Newborn',
    thumbnail: '/images/instagram/DcQ3z19RoME.jpg',
    order: 3,
    published: true,
  },
];

function defaultSectionFallback(): InstagramSectionData {
  return {
    settings: { ...DEFAULT_INSTAGRAM_SETTINGS },
    posts: DEFAULT_INSTAGRAM_POSTS.map((post, index) => ({
      ...post,
      _id: `default-${index}`,
    })),
  };
}

/**
 * Ensures the 4 existing Instagram links and default profile settings are seeded
 * into MongoDB once, so they stay added in Admin and can be edited/deleted freely.
 */
export async function ensureInstagramSeeded(): Promise<PublicInstagramSettings> {
  await connectDB();

  const existingSettings = await InstagramSettings.findOne({ key: 'instagram' }).lean();
  if (existingSettings?.seeded) {
    return {
      handle: existingSettings.handle || DEFAULT_INSTAGRAM_SETTINGS.handle,
      profileUrl: existingSettings.profileUrl || DEFAULT_INSTAGRAM_SETTINGS.profileUrl,
    };
  }

  let claimed = null;
  try {
    claimed = await InstagramSettings.findOneAndUpdate(
      { key: 'instagram', seeded: { $ne: true } },
      {
        $set: { seeded: true },
        $setOnInsert: {
          key: 'instagram',
          handle: DEFAULT_INSTAGRAM_SETTINGS.handle,
          profileUrl: DEFAULT_INSTAGRAM_SETTINGS.profileUrl,
        },
      },
      { upsert: true, new: true },
    ).lean();
  } catch (err) {
    const isDuplicateKey = typeof err === 'object' && err !== null && 'code' in err && err.code === 11000;
    if (!isDuplicateKey) throw err;
  }

  if (claimed) {
    const existingCount = await InstagramPost.countDocuments();
    if (existingCount === 0) {
      await InstagramPost.insertMany(DEFAULT_INSTAGRAM_POSTS);
    }
    return {
      handle: claimed.handle || DEFAULT_INSTAGRAM_SETTINGS.handle,
      profileUrl: claimed.profileUrl || DEFAULT_INSTAGRAM_SETTINGS.profileUrl,
    };
  }

  const latest = await InstagramSettings.findOne({ key: 'instagram' }).lean();
  return {
    handle: latest?.handle || DEFAULT_INSTAGRAM_SETTINGS.handle,
    profileUrl: latest?.profileUrl || DEFAULT_INSTAGRAM_SETTINGS.profileUrl,
  };
}

export async function getPublicInstagramSection(): Promise<InstagramSectionData> {
  try {
    await connectDB();
    const settingsDoc = await InstagramSettings.findOne({ key: 'instagram' }).lean();

    if (!settingsDoc?.seeded) {
      const existingPosts = await InstagramPost.find({ published: true })
        .sort({ order: 1, createdAt: -1 })
        .lean();

      if (existingPosts.length > 0) {
        return {
          settings: {
            handle: settingsDoc?.handle || DEFAULT_INSTAGRAM_SETTINGS.handle,
            profileUrl: settingsDoc?.profileUrl || DEFAULT_INSTAGRAM_SETTINGS.profileUrl,
          },
          posts: JSON.parse(JSON.stringify(existingPosts)),
        };
      }

      return defaultSectionFallback();
    }

    const posts = await InstagramPost.find({ published: true })
      .sort({ order: 1, createdAt: -1 })
      .lean();

    return {
      settings: {
        handle: settingsDoc.handle || DEFAULT_INSTAGRAM_SETTINGS.handle,
        profileUrl: settingsDoc.profileUrl || DEFAULT_INSTAGRAM_SETTINGS.profileUrl,
      },
      posts: JSON.parse(JSON.stringify(posts)),
    };
  } catch (err) {
    console.error('getPublicInstagramSection error:', err);
    return defaultSectionFallback();
  }
}
