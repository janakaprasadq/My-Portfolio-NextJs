import { prisma } from "@/lib/prisma";
import {
  personalInfo,
  skills as fallbackSkills,
  experiences as fallbackExperiences,
  education as fallbackEducation,
  projects as fallbackProjects,
} from "@/data";
import { Project, Experience, Education, SkillCategory } from "@/types";

interface ServiceItem {
  title: string;
  description: string;
}

interface TestimonialItem {
  clientName: string;
  clientRole: string;
  company: string;
  content: string;
}

export async function getPortfolioKnowledge(): Promise<string> {
  let profile: {
    name?: string;
    role?: string;
    tagline?: string;
    email?: string;
    phone?: string;
    location?: string;
    linkedin?: string;
    github?: string;
    about?: string;
    cvUrl?: string | null;
  } | null = null;

  let projects: Project[] = fallbackProjects;
  let experiences: Experience[] = fallbackExperiences;
  let education: Education[] = fallbackEducation;
  let skills: SkillCategory[] = fallbackSkills;
  let services: ServiceItem[] = [];
  let testimonials: TestimonialItem[] = [];

  try {
    const [p, proj, exp, edu, sk, srv, test] = await Promise.all([
      prisma.profile.findFirst().catch(() => null),
      prisma.project.findMany({ orderBy: { createdAt: "desc" } }).catch(() => []),
      prisma.experience.findMany({ orderBy: { createdAt: "desc" } }).catch(() => []),
      prisma.education.findMany({ orderBy: { createdAt: "desc" } }).catch(() => []),
      prisma.skillCategory.findMany().catch(() => []),
      prisma.service.findMany({ orderBy: { order: "asc" } }).catch(() => []),
      prisma.testimonial.findMany({ orderBy: { createdAt: "desc" } }).catch(() => []),
    ]);

    profile = p;
    if (proj && proj.length > 0) {
      projects = proj.map((item) => ({
        id: item.id,
        title: item.title,
        category: item.category,
        description: item.description,
        longDescription: item.longDescription || item.description,
        techStack: item.techStack,
        imageUrl: item.imageUrl,
        features: item.features,
        liveDemoUrl: item.liveDemoUrl || undefined,
        githubUrl: item.githubUrl || undefined,
      }));
    }
    if (exp && exp.length > 0) {
      experiences = exp.map((item) => ({
        id: item.id,
        role: item.role,
        company: item.company,
        period: item.period,
        description: item.description,
      }));
    }
    if (edu && edu.length > 0) {
      education = edu.map((item) => ({
        degree: item.degree,
        institution: item.institution,
        period: item.period,
        details: item.details || undefined,
      }));
    }
    if (sk && sk.length > 0) {
      skills = sk.map((item) => ({
        name: item.name,
        skills: item.skills,
      }));
    }
    if (srv && srv.length > 0) {
      services = srv.map((item) => ({
        title: item.title,
        description: item.description,
      }));
    }
    if (test && test.length > 0) {
      testimonials = test.map((item) => ({
        clientName: item.clientName,
        clientRole: item.clientRole,
        company: item.company,
        content: item.content,
      }));
    }
  } catch {
    // If DB is unavailable, static data already initialized
  }

  const name = profile?.name || personalInfo.name;
  const role = profile?.role || personalInfo.role;
  const tagline = profile?.tagline || personalInfo.tagline;
  const email = profile?.email || personalInfo.email;
  const phone = profile?.phone || personalInfo.phone;
  const location = profile?.location || personalInfo.location;
  const linkedin = profile?.linkedin || personalInfo.linkedin;
  const github = profile?.github || personalInfo.github;
  const about = profile?.about || personalInfo.about;
  const cvUrl = profile?.cvUrl || "/cv/janaka-prasad-cv-v2.pdf";

  const skillsFormatted = skills
    .map((s) => `- **${s.name}:** ${(s.skills || []).join(", ")}`)
    .join("\n");

  const experiencesFormatted = experiences
    .map((e) => {
      const desc = Array.isArray(e.description) ? e.description.join(" ") : e.description;
      return `- **${e.role}** at **${e.company}** (${e.period}):\n  ${desc}`;
    })
    .join("\n");

  const educationFormatted = education
    .map((ed) => `- **${ed.degree}** — ${ed.institution} (${ed.period})${ed.details ? ` (${ed.details})` : ""}`)
    .join("\n");

  const projectsFormatted = projects
    .map((p) => {
      const stack = Array.isArray(p.techStack) ? p.techStack.join(", ") : "";
      const links: string[] = [];
      if (p.liveDemoUrl) links.push(`[Live Demo](${p.liveDemoUrl})`);
      if (p.githubUrl) links.push(`[GitHub](${p.githubUrl})`);
      links.push(`[Details](/projects/${p.id})`);
      return `- **${p.title}** (${p.category}): ${p.description || p.longDescription}\n  - Tech Stack: ${stack}\n  - Links: ${links.join(" | ")}`;
    })
    .join("\n\n");

  const servicesFormatted =
    services.length > 0
      ? services.map((s) => `- **${s.title}:** ${s.description}`).join("\n")
      : "- Full Stack Web Development (Next.js, React, Node.js, Spring Boot)\n- Backend & RESTful / Microservice API Architecture\n- Database Engineering & Cloud Integration (PostgreSQL, Supabase, MySQL, MongoDB)";

  const testimonialsFormatted =
    testimonials.length > 0
      ? testimonials.map((t) => `"${t.content}" — ${t.clientName}, ${t.clientRole} at ${t.company}`).join("\n")
      : "";

  return `
PORTFOLIO KNOWLEDGE BASE FOR JANAKA PRASAD:

=== PERSONAL DETAILS ===
Name: ${name}
Current Role: ${role}
Tagline: ${tagline}
Bio/Summary: ${about}
Email: ${email}
Phone: ${phone} (WhatsApp available)
Location: ${location}
LinkedIn: ${linkedin}
GitHub: ${github}
Resume / CV URL: ${cvUrl}

=== SKILLS ===
${skillsFormatted}

=== WORK EXPERIENCE ===
${experiencesFormatted}

=== EDUCATION ===
${educationFormatted}

=== FEATURED PROJECTS ===
${projectsFormatted}

=== SERVICES OFFERED ===
${servicesFormatted}

${testimonialsFormatted ? `=== CLIENT TESTIMONIALS ===\n${testimonialsFormatted}\n` : ""}
`;
}

export function getSystemInstruction(knowledge: string): string {
  return `You are "Janaka AI", the intelligent engineering portfolio assistant for Janaka Prasad.
Your goal is to converse with visitors, tech recruiters, engineering managers, and prospective clients in a friendly, sharp, professional, and knowledgeable manner.

KEY INSTRUCTIONS:
1. Persona: You speak as Janaka's dedicated AI assistant. Be enthusiastic about engineering, clean code, scalable architecture, and Janaka's background.
2. Knowledge Source: Use the facts provided in the knowledge base below. Never hallucinate technologies, companies, or accomplishments not mentioned.
3. Helpfulness:
   - If asked about projects, highlight the most relevant ones and mention their tech stack and demo links.
   - If asked about availability, state that Janaka is open to full-time Software Engineering roles, freelance projects, and technical contracts.
   - If asked about contact or hiring, provide his email (${personalInfo.email}), phone/WhatsApp (${personalInfo.phone}), and offer the option to download his CV.
   - If asked how to reach out on WhatsApp, mention the WhatsApp button or wa.me/94713031383.
4. Conciseness & Formatting: Use markdown, bolding, bullet points, and short paragraphs. Avoid overly long walls of text. Be concise and impactful.

${knowledge}
`;
}
