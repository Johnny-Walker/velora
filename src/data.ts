import { ActivityLog, CommunityPost, SanctuarySettings } from "./types";

export const INITIAL_AFFIRMATIONS = [
  "You are exactly the mother your baby needs.",
  "Your baby loves the sound of your voice and the warmth of your touch.",
  "Taking care of yourself is a vital part of taking care of your little one.",
  "You are growing and learning alongside your beautiful baby every day.",
  "In the eyes of your child, you are the absolute center of the universe.",
  "Trust your instincts, you know your little one best.",
  "Every small moment of patience makes a lifetime of difference."
];

export const INITIAL_ACTIVITIES: ActivityLog[] = [
  {
    id: "act-1",
    time: "08:30 AM",
    title: "Morning nap started",
    description: "Gentle mode activated automatically",
    type: "sleep"
  },
  {
    id: "act-2",
    time: "07:15 AM",
    title: "Bottle feeding • 120ml",
    description: "Breast milk • Quick latch",
    type: "feeding"
  },
  {
    id: "act-3",
    time: "06:00 AM",
    title: "Diaper change",
    description: "Dry • Cleaned with organic wipes",
    type: "diaper"
  }
];

export const INITIAL_POSTS: CommunityPost[] = [
  {
    id: "post-1",
    author: "Elena Rousseau",
    avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBopZKxd1H7Z5ms_ay76MqHyaoqx_8mqnRZY7HPhpSrDy5RMG3owMWz39ih0kcuHN9edW1w9thzb-m3a9z6btZzFOmAcXuNIVwaaZjME4gSyuA2d3wt30Vy80WzDuFwDL8DVul79Ny2wHjvXYv51qgmIsUvexb2cCTTgCb9NQ0Do4yGXuIjbaJuQQ6-HTB9Y4sE2hrupavJZLL-Ol8CLPBxxyaPE_lRiT4lRSSbskc3h-Fwvaa3EQVmaNRd7X1UyKprHItrmfXj5Xc",
    timeAgo: "2 hours ago",
    title: "The Art of the Sleep Sanctuary",
    content: "Designing a space that nurtures both rest and connection requires a delicate balance of sensory inputs. We've curated a few essentials for your little one's first year: soft-glow low blue light lamps, high-thread organic bamboo linens, and custom ambient white noise loops.",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCb2OSxAQIuJvCbTv_z4MBv1uwxFpCWvOo3nrjXoKZTS4EPktPIVomKa-Nj_hLDlgosl9XnKAuhaGxmetb1BVubho_-h9D0MwC1Hjl_IkQ7wYc3DzMr2haU-3Ti5xCEsyf2HibTKOe7WX3GrDpnV8ZLxdyua6jq6L45whn1GEGVmQ49zTKrfkKH6lnN9q3ljfRmBX0BumPBAZXiKKdNCF3g6RZIGde1uT4xvmCw4iqO4jsxSMHZscZal2rLfSt_G5syiwgjqFnj_8U",
    category: "New Moms",
    likes: 243,
    commentsCount: 18,
    tags: ["✨ 12", "🤍 45", "🌿 8"],
    isLikedByUser: false,
    isBookmarkedByUser: true
  },
  {
    id: "post-2",
    author: "Sarah Jensen",
    avatarUrl: "", // renders a beautiful colored visual block
    timeAgo: "4 hours ago",
    title: "The smallest things take up the most room in your heart.",
    content: "Woke up to early morning light kissing these tiny toes. These postpartum weeks are a blur, but looking at this little face simplifies everything else in the world. Cherishing the sleepy, warm, quiet hours.",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuC-4whn9pbHlCVBUy66gOc-B93xBDt-e_zhePtXx-ZioqjrsYCpqloVtHltFCKz47i7HF1GIAO6Nb_YoFyfktzg5U0hY-djr3WdAhahK9LDogz69yy6KxBCeEiNSNmQtjq0I-Cw-GdCBGqtFbq8nxtbm1TO7vs-IwfPqT_r_H-CpzyRHHekITn31AbJp5LwBcK_yqDsdVRyUyZvuiQ8stoGYas9VtKFvT-vTE59ompY35wkuv7wHDXIEcxSsmqcMR8mBysg0lYaen0",
    category: "Mindfulness",
    likes: 89,
    commentsCount: 4,
    tags: ["🤍 24", "🌸 12"],
    isLikedByUser: false,
    isBookmarkedByUser: false
  }
];

export const INITIAL_SANCTUARY_SETTINGS: SanctuarySettings = {
  gentleMode: true,
  alertLevel: "Soft Glow",
  sanctuaryTime: true,
  fromTime: "08:00 PM",
  toTime: "07:00 AM",
  hideAdvancedMetrics: false,
  simplifyInterface: false
};
