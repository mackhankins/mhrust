export interface TagRef {
    name: string;
    slug: string;
}
export interface Post {
    title: string;
    slug: string;
    excerpt: string;
    image: string | null;
    tags: TagRef[];
    date: string;
    reading_time: number;
    content_html: string;
}
export interface Project {
    name: string;
    slug: string;
    short_description: string;
    url: string | null;
    repository_url: string | null;
    image: string | null;
    screenshots: string[];
    tech_stack: string[];
    tags: TagRef[];
    content_html: string;
}
export interface QuickFact {
    label: string;
    value: string;
}
export interface SkillGroup {
    group: string;
    items: string[];
}
export interface Profile {
    name: string;
    eyebrow: string;
    tagline: string;
    avatar: string;
    github: string;
    x: string;
    linkedin: string;
    quick_facts: QuickFact[];
    skills: SkillGroup[];
}
export interface Experience {
    company: string;
    title: string;
    description: string;
    company_url: string;
    start_date: string;
    end_date: string | null;
}
export interface Certification {
    name: string;
    issuer: string;
    credential_url: string;
    icon: string;
    earned_at: string;
}
export interface Resume {
    work_experiences: Experience[];
    certifications: Certification[];
}
