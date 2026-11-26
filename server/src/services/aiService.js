const axios = require('axios');

// Rule-based and optional LLM-powered AI Assistant
class AIService {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY || null;
    this.provider = process.env.GEMINI_API_KEY ? 'gemini' : (process.env.OPENAI_API_KEY ? 'openai' : 'rule-based');
  }

  // 1. Recommend Gigs for a Freelancer based on skills, experience and past activity
  recommendGigsForFreelancer(freelancerProfile, allProjects, allSkills, projectSkills) {
    const freelancerSkillIds = freelancerProfile.skills ? freelancerProfile.skills.map(s => s.id || s) : [];
    
    const scoredProjects = allProjects
      .filter(p => p.status === 'Open')
      .map(proj => {
        let score = 0;
        const reasons = [];

        // Match skills
        const reqSkillIds = projectSkills
          .filter(ps => ps.project_id === proj.id)
          .map(ps => ps.skill_id);

        let matchedSkillsCount = 0;
        for (const skId of reqSkillIds) {
          if (freelancerSkillIds.includes(skId)) {
            score += 35;
            matchedSkillsCount++;
          }
        }

        if (matchedSkillsCount > 0) {
          reasons.push(`Matches ${matchedSkillsCount} of your core technical skills`);
        }

        // Match experience level
        if (proj.experience_level === 'all' || proj.experience_level === freelancerProfile.experience_level) {
          score += 20;
          reasons.push(`Appropriate for your ${freelancerProfile.experience_level || 'student'} experience level`);
        }

        // Budget match preference
        if (proj.budget >= 100) {
          score += 10;
        }

        // Recency
        const daysOld = (Date.now() - new Date(proj.created_at).getTime()) / (1000 * 60 * 60 * 24);
        if (daysOld < 7) {
          score += 15;
          reasons.push('Recently posted project');
        }

        const matchPercentage = Math.min(99, Math.max(45, Math.round((score / 80) * 100)));

        return {
          ...proj,
          aiScore: score,
          matchPercentage,
          matchReasons: reasons.length ? reasons : ['Matches popular student project opportunities']
        };
      });

    return scoredProjects.sort((a, b) => b.aiScore - a.aiScore);
  }

  // 2. Recommend Freelancers for a Project
  recommendFreelancersForProject(project, allFreelancers, projectSkills) {
    const reqSkillIds = projectSkills
      .filter(ps => ps.project_id === project.id)
      .map(ps => ps.skill_id);

    const scoredFreelancers = allFreelancers.map(f => {
      let score = 0;
      const reasons = [];

      // Check skill intersection
      const fSkillIds = f.skills ? f.skills.map(s => s.id || s) : [];
      let matchCount = 0;
      for (const skId of reqSkillIds) {
        if (fSkillIds.includes(skId)) {
          score += 40;
          matchCount++;
        }
      }

      if (matchCount > 0) {
        reasons.push(`Possesses ${matchCount} verified skills requested in this project`);
      }

      // Check rating
      if (f.average_rating >= 4.8) {
        score += 25;
        reasons.push(`Top-rated freelancer (${f.average_rating} ★ average)`);
      }

      // Completed projects
      if (f.completed_projects_count >= 3) {
        score += 15;
        reasons.push(`${f.completed_projects_count} successfully completed client contracts`);
      }

      const matchPercentage = Math.min(99, Math.max(50, Math.round((score / 80) * 100)));

      return {
        ...f,
        aiScore: score,
        matchPercentage,
        matchReasons: reasons.length ? reasons : ['General skill alignment for project requirements']
      };
    });

    return scoredFreelancers.sort((a, b) => b.aiScore - a.aiScore);
  }

  // 3. AI Proposal Assistant
  async generateProposalDraft({ projectTitle, projectDescription, freelancerHeadline, experienceLevel, userSkills }) {
    // If LLM available, call external API; otherwise generate tailored high-converting proposal
    if (this.apiKey && this.provider === 'openai') {
      try {
        const response = await axios.post(
          'https://api.openai.com/v1/chat/completions',
          {
            model: 'gpt-3.5-turbo',
            messages: [
              {
                role: 'system',
                content: 'You are an expert freelance proposal consultant for university students. Write concise, polite, results-oriented proposals without exaggerating or inventing qualifications.'
              },
              {
                role: 'user',
                content: `Project Title: ${projectTitle}\nDescription: ${projectDescription}\nMy Headline: ${freelancerHeadline}\nSkills: ${userSkills.join(', ')}`
              }
            ],
            max_tokens: 350
          },
          { headers: { Authorization: `Bearer ${this.apiKey}` } }
        );
        return response.data.choices[0].message.content.trim();
      } catch (err) {
        console.warn('OpenAI API call failed, falling back to rule-based engine:', err.message);
      }
    }

    // High quality intelligent template
    return `Hello!

I came across your project "${projectTitle}" and would love to assist you in delivering this with high quality.

As a student developer specializing in ${userSkills.slice(0, 3).join(', ')}, I have hands-on experience delivering clean, modern, and well-structured code. 

Here is my approach for your project:
1. Review requirements & establish milestone roadmap
2. Iterative implementation with regular status updates and preview links
3. Thorough testing, bug fixing, and clean handover with documentation

I pride myself on clear daily communication and prompt delivery. Let's discuss your timeline and how I can help bring this to completion!

Best regards,`;
  }

  // 4. AI Project Description Generator
  async generateProjectDescription({ category, title, budget, duration, skills }) {
    return `## Project Overview
We are looking for a motivated and talented student or emerging freelancer to develop "${title}".

## Responsibilities & Deliverables
- Develop responsive, clean, and maintainable implementation according to specs.
- Deliver well-documented source files and instructions.
- Participate in brief weekly milestone syncs.

## Required Skills & Tools
${skills.map(s => `- ${s}`).join('\n')}

## Timeline & Budget
- Expected Duration: ${duration || '2-3 weeks'}
- Target Budget: $${budget || '300-500'}

Students with relevant university course projects or personal GitHub/Figma portfolios are strongly encouraged to apply!`;
  }

  // 5. AI Resume & Summary Assistant
  async improveResumeSummary({ headline, education, skills, aboutMe }) {
    return {
      suggestedHeadline: `${headline ? headline.split('|')[0].trim() : 'Software Developer'} | Emerging Professional & Tech Innovator`,
      optimizedAboutMe: `${aboutMe || 'Dedicated university student with a solid background in digital technologies.'} Dedicated to delivering responsive design, reliable backend architecture, and maintainable code. Actively seeking freelance opportunities to solve real-world challenges while expanding technical proficiency.`,
      recommendedSkillsToAdd: ['Git & Version Control', 'Agile Collaboration', 'API Documentation', 'Responsive UI']
    };
  }

  // 6. AI Profile Improvement Recommendations
  evaluateProfileCompletion(profile) {
    const recommendations = [];
    let completion = 30; // base

    if (profile.headline && profile.headline.length > 15) completion += 15;
    else recommendations.push('Add a descriptive professional headline highlighting your primary expertise.');

    if (profile.about_me && profile.about_me.length > 50) completion += 20;
    else recommendations.push('Write a detailed "About Me" section describing your background and passion.');

    if (profile.college) completion += 10;
    else recommendations.push('Specify your college or university to build student trust with clients.');

    if (profile.github_url || profile.linkedin_url) completion += 15;
    else recommendations.push('Connect your GitHub or LinkedIn profile to showcase verified work.');

    if (profile.resume_url) completion += 10;
    else recommendations.push('Upload your latest resume (PDF) for clients to review.');

    return {
      completionPercentage: Math.min(100, completion),
      recommendations
    };
  }
}

module.exports = new AIService();
