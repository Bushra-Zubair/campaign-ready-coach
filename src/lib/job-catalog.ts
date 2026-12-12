import sample from "../../public/sample-job-description.txt?raw";

export type Job = { id: string; title: string; company: string; location: string; summary: string; text: string };

const jd = (title: string, about: string, duties: string[], reqs: string[]) =>
  `${title}:\n\nAbout the job\n${about}\n\nJob Responsibilities:\n${duties.join("\n")}\n\nRequirements\n${reqs.join("\n")}`;

export const jobs: Job[] = [
  { id: "dma", title: "Digital Marketing Assistant", company: "Biocytogen", location: "Boston, MA", summary: "Social media, content, Google Ads and analytics for a life-science brand.", text: sample },
  { id: "smc", title: "Social Media Coordinator", company: "Harbor Coffee Co.", location: "Remote", summary: "Plan and post daily content across Instagram, TikTok and LinkedIn.", text: jd("Social Media Coordinator", "Help a growing coffee brand stay fun and visible online.", ["Plan a weekly social media content calendar", "Write engaging captions and short posts", "Create graphics in Canva", "Track engagement metrics and report weekly"], ["Experience with social media management", "Strong writing skills", "Familiarity with Canva or Adobe"]) },
  { id: "cwa", title: "Content Writer", company: "BrightPath Learning", location: "Hybrid · Cambridge, MA", summary: "Write blog posts, emails and website copy that people actually read.", text: jd("Content Writer", "Write clear, friendly content for an education company.", ["Write blog posts and email campaigns", "Edit website copy for SEO", "Research topics and interview experts"], ["Strong writing and communication skills", "Basic SEO knowledge", "Detail-oriented and organized"]) },
  { id: "gda", title: "Junior Graphic Designer", company: "Studio Nine", location: "New York, NY", summary: "Design social graphics, banners and simple videos for client brands.", text: jd("Junior Graphic Designer", "Join a small design studio making brand visuals.", ["Design social media graphics and infographics", "Edit short videos for campaigns", "Prepare event and webinar visuals"], ["Proficiency in Canva, Adobe Photoshop or Illustrator", "Video editing tools such as CapCut", "A portfolio of design work"]) },
  { id: "ppc", title: "PPC Marketing Associate", company: "Northwind Retail", location: "Remote", summary: "Run Google Ads campaigns, keywords and budgets for an online store.", text: jd("PPC Marketing Associate", "Grow online sales through paid search.", ["Manage Google Ads campaigns", "Do keyword research", "Optimize ads using performance data", "Report on campaign performance"], ["Familiarity with Google Ads and Google Analytics", "Analytical mindset", "Comfort with spreadsheets"]) },
  { id: "seo", title: "SEO Assistant", company: "Greenleaf Health", location: "Hybrid · Boston, MA", summary: "Improve search rankings with keywords, page updates and reporting.", text: jd("SEO Assistant", "Help patients find us on search engines.", ["Support SEO/SEM initiatives", "Research keywords and update web pages", "Track website traffic in Google Analytics"], ["Basic SEO knowledge", "Familiarity with Google Analytics", "Strong research skills"]) },
  { id: "ema", title: "Email Marketing Assistant", company: "Lumen Events", location: "Remote", summary: "Write and test newsletters and event emails that drive sign-ups.", text: jd("Email Marketing Assistant", "Get people excited about our events.", ["Write email campaigns and newsletters", "Track open and click rates", "Promote events and webinars"], ["Strong writing skills", "Analytical skills", "Organized and able to manage deadlines"]) },
  { id: "cma", title: "Community & Events Assistant", company: "City Makers Hub", location: "Chicago, IL", summary: "Promote workshops, grow our community and help run local events.", text: jd("Community & Events Assistant", "Bring people together at our maker space.", ["Promote free workshops on social media", "Support event planning and registration", "Collaborate with partners on marketing materials"], ["Strong communication skills", "Social media experience", "Friendly and highly organized"]) },
];

/** Search by words in title, summary or description; empty query returns all jobs. */
export function searchJobs(query: string): Job[] {
  const words = query.toLowerCase().split(/\W+/).filter((w) => w.length > 2 && !["and", "the", "for", "assistant", "junior"].includes(w));
  if (!words.length) return jobs;
  return jobs
    .map((j) => {
      const hay = `${j.title} ${j.summary}`.toLowerCase(), body = j.text.toLowerCase();
      return { j, s: words.reduce((n, w) => n + (hay.includes(w) ? 3 : body.includes(w) ? 1 : 0), 0) };
    })
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.j);
}
