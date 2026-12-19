// tests/migration.test.js
import { describe, it, expect } from 'vitest';
import { bio, education, certifications, commits, projects, contact, contentByLang } from '../src/data/content.js';
import { DRIVES, validateContent } from '../src/data/schema.js';

describe('conteúdo do portfólio', () => {
  it('mantém a bio', () => {
    expect(bio.text).toContain('Engenharia de Software no Biopark');
    expect(bio.stack[0]).toBe('TypeScript');
    expect(bio.stack).toContain('Drizzle ORM');
  });

  it('mantém a formação, sem descrição repetida', () => {
    expect(education.map((e) => e.id)).toEqual(['biopark1', 'biopark']);
    expect(education[1].degree).toBe('Engenharia de Software');
    expect(education[0].description).toContain('Banco de Questões Donaduzzi');
    expect(education[0].description).not.toBe(education[1].description);
  });

  it('mantém as certificações', () => {
    expect(certifications).toContain('Google Cloud Cybersecurity');
    expect(certifications).toContain('Google Cloud IA Generativa');
  });

  it('mantém a experiência', () => {
    expect(commits.map((c) => c.id)).toEqual(['inside-sistemas', 'c.vale', 'Iriedi']);
    expect(commits.map((c) => c.hash)).toEqual(['a1f3c9d', 'e7b2001', '4d8f61a']);
    expect(commits[0].tag).toBeNull(); // saiu da Inside em dez/2026, sem emprego atual marcado
    expect(commits[0].roles).toHaveLength(2);
    expect(commits[0].roles[0].stack).toContain('n8n');
    expect(commits.flatMap((c) => c.roles.flatMap((r) => r.additions)).join(' ')).not.toContain('- sos');
  });

  it('põe cada projeto numa unidade conhecida e cobre todas as unidades', () => {
    const driveIds = DRIVES.map((d) => d.id);
    projects.forEach((p) => expect(driveIds).toContain(p.drive));
    driveIds.forEach((id) => expect(projects.some((p) => p.drive === id)).toBe(true));
  });

  it('marca no dado quais projetos entram no currículo', () => {
    const byId = Object.fromEntries(projects.map((p) => [p.id, p]));
    expect(byId['barberfoundation'].showInCv).toBe(true);
    expect(byId['orcamento-v2'].showInCv).toBe(true);
    expect(byId['price-drop'].showInCv).toBe(false);
  });

  it('tem versão em inglês válida e com a mesma estrutura', () => {
    const en = contentByLang.en;
    expect(validateContent(en)).toEqual({ ok: true });
    expect(en.projects.map((p) => p.id)).toEqual(projects.map((p) => p.id));
    expect(en.commits.map((c) => c.id)).toEqual(commits.map((c) => c.id));
    expect(en.projects.map((p) => p.featured)).toEqual(projects.map((p) => p.featured));
    expect(en.contact).toEqual(contact);
  });

  it('destaca projetos com o que foi feito', () => {
    const featured = projects.filter((p) => p.featured);
    expect(featured.map((p) => p.id)).toEqual(['naruto-storm-recomp', 'barberfoundation', 'visao', 'dwload']);
    featured.forEach((p) => expect(p.highlights.length).toBeGreaterThan(0));
  });

  it('usa o WhatsApp com o nono dígito', () => {
    expect(contact).toEqual({
      name: 'Gabryel Paiva Neves',
      email: 'gabryelpaiva123@gmail.com',
      github: 'OPaiva-1721',
      whatsapp: 'https://wa.me/5544998727549',
    });
  });
});
