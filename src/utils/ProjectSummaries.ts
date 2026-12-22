import { ProjectCardData } from "./interfaces";

const awaconimg = "/project-imgs/binge-eating/binge.gif";

//looppanel notetaker
const loopnote = "/project-imgs/loop-note/loop-note.gif";
const final = "/project-imgs/loop-note/final-design.webp";
const questions = "/project-imgs/loop-note/editor-question.webp";


//award revamp
const awardRevamo = "/project-imgs/award program/award-revamp-thumb.mp4";

//continuous rewards
const keka = "/project-imgs/continuous rewards/Thumb-2.webp";
const transactions = "/project-imgs/continuous rewards/employee-transaction-thumb.webp";
const milestone = "/project-imgs/continuous rewards/employee milestone data-thumb.webp";

const loopinfo = "/project-imgs/looppanel-insights/insight-thumb.gif";
const wish = "/project-imgs/kekawish/thumb-cr.webp";
const award = "/project-imgs/award program/Thumb-certi-spot.webp";
const awardPrograms = "/project-imgs/award program/Thumb-certi-spot.webp";
const kurakaani = "/project-imgs/kurakaani/01.webp";
const loopdata = "/project-imgs/loop-research/loop-research.gif";

//interconnect
const interconnect = "/project-imgs/interconnect/interconnect-thumb.webp";
const engagementAgent = "/project-imgs/engagement-agent/engagement-agent.mp4";
const referral = "/project-imgs/interconnect/referral.webp";
const holidayCalendar = "/project-imgs/holiday-calendar/thumb.webp";

export interface ProjectMeta {
  duration: string;
  role: string;
  scope: string;
  impact: string;
}

export type ProjectSummary = ProjectCardData & { meta: ProjectMeta };

/**
 * Edit this list to control which projects appear and in what order.
 * - Add an id to show a project
 * - Remove an id to hide it
 * - Reorder ids to change display order
 */
export const PROJECT_DISPLAY_ORDER: string[] = [
  // Keka Awards leads.
  "8",
  // "13", Glific — hidden for now; to bring it back, uncomment it here and
  // take it out of UNLISTED_PROJECT_IDS
  "7", // Kekawish
  "1",
  // "2", Looppanel, highlights view — hidden for now, same as Glific above
  "10",
  // "12", the HR copilot — kept for a mini updates section
  // "9",
  // "6",
  // "5",
  // "11",
  // "10",
];

/**
 * Projects that are a card and nothing more — there is no case study behind
 * them, so they don't open, and nothing links to them.
 */
export const NO_CASE_STUDY_IDS = new Set(["10", "11", "12"]);

/** Number of featured projects shown as large cards on the home page. */
export const FEATURED_PROJECT_COUNT = 3;

const projectsById: Record<string, ProjectSummary> = {
  "13": {
    id: "13",
    chapter: "Platform redesign",
    company: "Glific",
    newdesc: "NGOs run their WhatsApp programmes on Glific, and its navigation had grown into one long sidebar.",
    description: "Redesigning Glific, the WhatsApp platform NGOs use to run programmes with the people they serve.",
    title: "Glific 2.0 : Redesigning the WhatsApp platform NGOs run their programmes on",
    img: "",
    year: "Glific / 2026",
    tags: ["Product Design", "Information Architecture"],
    type: "client",
    details: "Research with the people who build on Glific, eight principles, and four key pages redesigned through ten review rounds.",
    accentColor: "#11452B",
    bgColor: "#eef4f0ff",
    meta: {
      duration: "Sep – Dec 2026",
      role: "Product designer, end to end",
      scope: "Navigation, Chats, Home, Flows",
      impact: "",
    },
  },
  "10": {
    id: "10",
    chapter: "Mobile, end to end",
    company: "AI experiments",
    newdesc: "Gated community residents rely on external networks for job referrals.",
    description: "Developed & designed an app to help people in gated communities post jobs and get referrals",
    title: "Interconnect : Professional networking for gated societies",
    img: interconnect,
    images: [interconnect, referral],
    year: "Personal project / 2026",
    tags: ["Vibe coding", "Research"],
    tools: ["Xcode", "Figma"],
    type: "client",
    details: "Interconnect : Platform for people in gated societies to post jobs and get referals for open jobs",
    bgColor: "#fffbf4ff",
    story: "The time I wanted to help my wife find a job.",
    meta: {
      duration: "2026",
      role: "Designer",
      scope: "Scope",
      impact: "Impact",
    },
  },
  "12": {
    id: "12",
    company: "Keka HR",
    newdesc: "HR teams only learn someone is disengaged once they have already resigned.",
    description: "Built a chat copilot prototype that shows HR who is at risk of leaving and walks a manager through the conversation.",
    title: "An HR copilot that spots disengagement before people quit",
    img: engagementAgent,
    year: "Keka HR / 2025",
    tags: ["AI Agent", "Prototyping", "Enterprise UX"],
    type: "client",
    details: "AI co-pilot to help HRBPs identify early attrition; Managers engage their team members; and employees communicate upwards.",
    accentColor: "#5842B4f1",
    bgColor: "#f4f6ffff",
    meta: {
      duration: "2026",
      role: "Design & build",
      scope: "HR copilot prototype",
      impact: "A working demo of how an AI agent could sit inside an HR workflow.",
    },
  },
  "11": {
    id: "11",
    company: "Keka HR",
    newdesc: "Redesigned Keka's holiday calendar for global teams to flexibly assign custom groups to a leave instead of an entire calendar",
    description: "Redesigned Keka's holiday calendar framework to support multi-location enterprise teams and regional holiday lists.",
    title: "Redesigned Keka's Holiday Calendar for Multi-Location Enterprise Teams",
    img: holidayCalendar,
    // images: [holidayCalendar, "/project-imgs/award-programs/open-nominations-dates.webp"],
    year: "Keka HR / 2026",
    tags: ["Product Design", "Enterprise UX"],
    type: "client",
    details: "Moved holiday calendar from audience first approach to a leave first approach",
    accentColor: "#0d9488",
    bgColor: "#e8f4f1ff",
    meta: {
      duration: "2025",
      role: "Design Strategy & Execution",
      scope: "Enterprise Holiday & Leave System",
      impact: "Streamlined regional holiday setup and automated leave logic across enterprise accounts.",
    },
  },
  "9": {
    id: "9",
    company: "Keka HR",
    newdesc: "Built flexible decision-making workflows on Keka HR, enabling enterprise teams to manage employee awards entirely on the platform.",
    description: "Rebuilt Keka's award programs into a governed nomination workflow to unblock enterprise deals.",
    title: "Unblocked Stalled Enterprise Deals by Rebuilding Keka's Award Workflow",
    tools: ["Claude", "Snowflake", "Figma"],
    img: awardPrograms,
    images: [
      "/project-imgs/award-programs/thumb.webp",
      "/project-imgs/award-programs/nominations required.webp",
      "/project-imgs/award-programs/nominations workflow.webp",
      "/project-imgs/award-programs/Category creation.webp",
      "/project-imgs/award-programs/nominee list.webp",
    ],
    year: "Keka / 2026",
    tags: ["Customer interviews", "AI prototyping", "Enterprise UX"],
    type: "client",
    details: "Designed customizable nomination and evaluation workflows in Keka HR’s award platform to support 5000+ employee companies",
    accentColor: "#f59e0b",
    bgColor: "#fef3c7ff",
    meta: {
      duration: "Feb – Apr 2026",
      role: "Design Strategy & Execution",
      scope: "Enterprise Award Programs",
      impact: "Unblocked enterprise deals stalled at evaluation; beta programs reached announcement phase for the first time.",
    },
  },
  "8": {
    id: "8",
    chapter: "Shipping without a PM",
    company: "Keka HR",
    newdesc: "Low platform adoption due to missing features and broken loops ",
    description: "Ran the entire redesign solo using AI — research, prioritization, and engineering handoff — with no PM on the project.",
    title: "How I revamped Keka's awards platform using AI workflows without a PM",
    img: awardRevamo,
    year: "Keka HR / 2026",
    tags: ["UX Research", "AI prototyping", "Product management"],
    tools: ["NotebookLM", "Descript", "Figma"],
    type: "client",
    details: "Unblocked 10+ sales deals by removing restrictions in Awards platform, using AI-native workflows while driving the work end-to-end without a PM.",
    accentColor: "#5842B4",
    // Page background while this project is the active card in the scrolling
    // project list. Omit it to fall back to a tone sampled from `img`.
    bgColor: "#fffcf8ff",
    story: "The time I also donned the PM hat.",
    meta: {
      duration: "Nov 2025 – Jan 2026",
      role: "Design Strategy & Execution",
      scope: "Enterprise Recognition System",
      impact: "Increased internal operational agility and empowered HR teams with full self-service autonomy.",
    },
  },
  "6": {
    id: "6",
    company: "Keka HR",
    newdesc: "Added points based recognition into existing workflows for managers and peers to recognize great work",
    description: "Solved the problem of companies using two platforms for their HRMS and rewards, leading to fragmentation and added cost.",
    title: "Drove a New Revenue Stream & Secured 10+ Enterprise Accounts in 5 Months",
    tools: ["Figma"],
    img: keka,
    images: [keka, transactions, milestone],
    year: "Keka HR / 2024",
    tags: ["Systems Thinking", "Revenue Growth"],
    type: "client",
    details: "Designed a unified Rewards platform natively integrated into Keka's HRMS, driving a new revenue stream and securing 140+ accounts.",
    accentColor: "#5842B4",
    bgColor: "#fff2e6ff",
    meta: {
      duration: "Jun'24 – Nov'24",
      role: "Design, Research, Execution",
      scope: "B2B Reward & Recognition System",
      impact: "Directly contributed to securing 10+ enterprise accounts.",
    },
    aiSummary:
      "The Continuous Rewards Platform natively bridged fragmented HR and disparate reward systems into a deeply unified ecosystem.\n\nHere are the top highlights:\n• Allowed admins to assign Geo-specific conversion rates, upload custom icons, and apply brand languages like 'donuts'.\n• Automated milestone rewards for birthdays and work anniversaries based on internal Keka payroll data.\n• Introduced highly flexible tracking for cross-border spends and complex point limitations.\n\nUltimately, this massive capability upgrade drove a brand new direct revenue stream and secured over 10 enterprise accounts within just 5 months of launch.",
  },
  "2": {
    id: "2",
    company: "Looppanel",
    newdesc: "Helped teams take evidence-backed decisions by connecting insights to sources",
    description: "Helped teams take evidence-backed decisions by connecting insights to sources",
    title: "Redesigned the highlights view for UX Researchers to synthesize research data into actionable insights & get stakeholder buy-in",
    img: loopinfo,
    // images: [loopinfo, loopnote],
    year: "Looppanel / 2022",
    tags: ["Data Analysis", "Research Ops"],
    type: "client",
    details: "Interview highlights view",
    accentColor: "#6366f1",
    bgColor: "#eef2ffff",
    meta: {
      duration: "Apr'22 – Jun'22",
      role: "Founding Designer",
      scope: "Qualitative Data Analysis Suite",
      impact: "Significantly improved insight discovery velocity for cross-functional teams.",
    },
  },
  "7": {
    id: "7",
    company: "Keka HR",
    newdesc: "Daily active usage fell by 50% on the peer wish feature and Keka's social wall.",
    description: "Scaled weekly engagement from 15k to 100k users by redesigning the workplace celebrations framework.",
    title: "Revived falling engagement on HR platform wall by adding delight when people wish each other on special days",
    img: wish,
    // images: [wish, keka],
    year: "Keka HR / 2025",
    tags: ["Growth Design", "AI prototyping", "Data analysis", "Beta Testing"],
    tools: ["Claude", "Figma"],
    type: "client",
    details: "Scaled weekly engagement from 15k to 100k users by adding delight when people wish each other on their special day",
    accentColor: "#5842B4",
    bgColor: "#fdfbffff",
    story: "The time a simple CTA 6x'ed engagement.",
    meta: {
      duration: "Nov'24 – Jan'25",
      role: "Design & Execution",
      scope: "Enterprise Engagement System",
      impact: "5x increase in employee engagement and 3x adoption growth.",
    },
  },
  "1": {
    id: "1",
    chapter: "0 → 1 with AI",
    company: "Looppanel",
    newdesc: "Research data was scattered across multiple tools that were not linked",
    description: "Zoom bot helped consolidate all the research data into a single view for user researchers",
    title: "Cut research synthesis time by 5x with an AI-powered meeting bot",
    tools: ["ProtoPie", "Figma"],
    img: loopnote,
    // images: [loopnote, final, questions],
    year: "Looppanel / 2022",
    tags: ["Competitor study", "User research", "Prototyping"],
    type: "client",
    details: "Zoom bot with question script to record notes & generate transcript to remove 5 external tools from the workflow ",
    accentColor: "#537FE5",
    bgColor: "#f4f7ffff",
    story: "The time I replaced 5 tools with one AI bot.",
    meta: {
      duration: "Jan'22 – Mar'22",
      role: "Founding Designer",
      scope: "AI-Powered Research Bot",
      impact: "Reduced synthesis time by 5x through workflow automation.",
    },
  },
  "3": {
    id: "3",
    company: "Nimbuzz",
    newdesc: "Developed a comprehensive Design Language System that reduced design-to-dev velocity by 60%.",
    description: "Developed a comprehensive Design Language System that reduced design-to-dev velocity by 60%.",
    title: "Nimbuzz: Scaling a Super App Design System",
    img: kurakaani,
    images: [kurakaani, interconnect],
    year: "2025-26",
    tags: ["Design Systems", "Velocity"],
    type: "client",
    details: "Nimbuzz / UI Designer",
    accentColor: "#2563eb",
    bgColor: "#eff6ffff",
    meta: {
      duration: "2021",
      role: "UI & Systems Design",
      scope: "Atomic Design Language System",
      impact: "60% reduction in screen design and handoff time.",
    },
  },
  "5": {
    id: "5",
    company: "Looppanel",
    newdesc: "Simplified the user experience for new and first time users by creating logical groupings of features",
    description: "Simplified the user experience for new and first time users by creating logical groupings of features",
    title: "Redesigned the information architecture of Looppanel to improve feature discovery and data organization.",
    img: loopdata,
    // images: [loopdata, loopnote, loopinfo],
    year: "2025-26",
    tags: ["Product", "Design research"],
    type: "client",
    details: "Information architecture revamp",
    accentColor: "#537FE5",
    bgColor: "#f3e8ffff",
    meta: {
      duration: "Jun'22 – Jul'22",
      role: "Product Designer",
      scope: "Information Architecture revamp",
      impact: "Increased discoverability of features and customer satisfaction.",
    },
  },
  "4": {
    id: "4",
    company: "NID",
    newdesc: "Designed a multi-sensory hardware device to help users regain control over binge-behavior through mindful habit-forming.",
    description: "Designed a multi-sensory hardware device to help users regain control over binge-behavior through mindful habit-forming.",
    title: "Mindful Hardware: Tackling Binge Behavior",
    img: awaconimg,
    year: "2025-26",
    tags: ["IoT", "Behavioral Design"],
    type: "client",
    details: "Master's Project / NID",
    accentColor: "#537FE5",
    bgColor: "#ecfdf5ff",
    meta: {
      duration: "Aug'22 – Oct'22",
      role: "Research & Industrial Design",
      scope: "Behavioral Intervention Device",
      impact: "Developed a functional prototype for emotional regulation.",
    },
  },
};

export const projectSummaries: ProjectSummary[] = PROJECT_DISPLAY_ORDER.map((id) => {
  const project = projectsById[id];
  if (!project) {
    console.warn(`ProjectSummaries: unknown project id "${id}" in PROJECT_DISPLAY_ORDER`);
    return null;
  }
  return project;
}).filter((project): project is ProjectSummary => project !== null);

/** Featured / main projects — first N entries from PROJECT_DISPLAY_ORDER. */
export const mainProjectSummaries = projectSummaries.slice(0, FEATURED_PROJECT_COUNT);

/**
 * Projects kept out of the list (and out of "next project"), but still open
 * by their own link, /project/<id>.
 */
// Off the home list, but their pages still open by link (Glific and
// Looppanel's highlights view, both hidden for now).
export const UNLISTED_PROJECT_IDS: string[] = ["13", "2"];

export const unlistedProjectSummaries: ProjectSummary[] = UNLISTED_PROJECT_IDS
  .map((id) => projectsById[id])
  .filter((project): project is ProjectSummary => Boolean(project));
