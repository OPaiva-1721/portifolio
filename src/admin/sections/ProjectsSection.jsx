import { DRIVES, emptyProject } from '../../data/schema.js';
import Field from '../fields/Field.jsx';
import ListEditor from '../fields/ListEditor.jsx';
import StringListEditor from '../fields/StringListEditor.jsx';

export default function ProjectsSection({ value, onChange }) {
  return (
    <div className="admin-section">
      <ListEditor
        items={value}
        onChange={onChange}
        createItem={emptyProject}
        addLabel="+ adicionar projeto"
        title={(item, index) => item.name || `projeto ${index + 1}`}
      >
        {(project, update, index) => (
          <>
            <Field
              label="Identificador"
              value={project.id}
              onChange={(next) => update({ ...project, id: next })}
              hint="Único entre os projetos. Não aparece no site."
            />
            <Field label="Nome" value={project.name} onChange={(next) => update({ ...project, name: next })} />
            <div className="admin-field">
              <label className="admin-field-label" htmlFor={`drive-${index}`}>
                Unidade
              </label>
              <select
                id={`drive-${index}`}
                className="admin-input"
                value={project.drive}
                onChange={(event) => update({ ...project, drive: event.target.value })}
              >
                {DRIVES.map((drive) => (
                  <option value={drive.id} key={drive.id}>
                    Unidade {drive.letter}: {drive.label}
                  </option>
                ))}
              </select>
              <p className="admin-field-hint">Em qual prateleira da biblioteca o disco aparece.</p>
            </div>
            <Field
              label="Descrição"
              value={project.description}
              multiline
              onChange={(next) => update({ ...project, description: next })}
            />
            <Field
              label="Status"
              value={project.status}
              onChange={(next) => update({ ...project, status: next })}
              hint="ex.: experimental, protótipo, funcional"
            />
            <Field
              label="Ano"
              value={project.year}
              onChange={(next) => update({ ...project, year: next })}
            />
            <StringListEditor
              label="Stack"
              items={project.stack}
              onChange={(next) => update({ ...project, stack: next })}
            />
            <Field
              label="Link"
              value={project.href}
              onChange={(next) => update({ ...project, href: next })}
              hint="Precisa começar com https://"
            />
            <Field
              label="Site no ar"
              value={project.demo}
              onChange={(next) => update({ ...project, demo: next })}
              hint="Opcional. Se preencher, precisa começar com https://"
            />
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={project.featured}
                onChange={(event) => update({ ...project, featured: event.target.checked })}
              />
              aparece em &quot;Projetos em destaque&quot;
            </label>
            <StringListEditor
              label="O que fiz (só aparece nos destaques)"
              items={project.highlights}
              onChange={(next) => update({ ...project, highlights: next })}
            />
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={project.showInCv}
                onChange={(event) => update({ ...project, showInCv: event.target.checked })}
              />
              aparece no currículo (/#cv)
            </label>
          </>
        )}
      </ListEditor>
    </div>
  );
}
