// Centraliza todo o conteúdo editável do site.
// Os dados vivem em content.json para que o painel em /#admin consiga reescrevê-los.
// content.en.json tem a mesma forma, com o texto em inglês (editado à mão; o painel edita só o PT).
import data from './content.json';
import dataEn from './content.en.json';

export const bio = data.bio;
export const education = data.education;
export const certifications = data.certifications;
export const commits = data.commits;
export const projects = data.projects;
export const contact = data.contact;

export const contentByLang = { pt: data, en: dataEn };
