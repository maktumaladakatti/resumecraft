import { Document, Page, Text, View, StyleSheet, pdf } from '@react-pdf/renderer';
import type { ResumeContent, TemplateId } from '../../lib/types';
import { visibleResume } from './viewModel';

/**
 * Selectable-text A4 PDFs via @react-pdf/renderer.
 * Same content, section order, and empty-section filtering as the HTML preview.
 */

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 10.5, fontFamily: 'Helvetica', color: '#1a1a1a', lineHeight: 1.45 },
  name: { fontSize: 20, fontFamily: 'Helvetica-Bold', textAlign: 'center' },
  contact: { textAlign: 'center', color: '#555', marginTop: 4, fontSize: 9.5 },
  headerRule: { borderBottomWidth: 1.6, borderBottomColor: '#21152A', marginTop: 8, marginBottom: 4 },
  sectionTitle: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    color: '#21152A',
    borderBottomWidth: 0.6,
    borderBottomColor: '#D8CFD9',
    paddingBottom: 2,
    marginTop: 12,
    marginBottom: 5,
  },
  bold: { fontFamily: 'Helvetica-Bold' },
  muted: { color: '#555' },
  entry: { marginBottom: 5 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  // Modern
  modernPage: { flexDirection: 'row', fontSize: 10.5, fontFamily: 'Helvetica', color: '#1a1a1a', lineHeight: 1.45 },
  sidebar: { width: '34%', backgroundColor: '#21152A', color: '#FFF8F2', padding: 20, minHeight: '100%' },
  sidebarName: { fontSize: 16, fontFamily: 'Helvetica-Bold', lineHeight: 1.25 },
  sidebarContact: { fontSize: 9, color: '#E8DFE8', marginTop: 3 },
  sidebarTitle: {
    fontSize: 9.5,
    fontFamily: 'Helvetica-Bold',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    color: '#FF705B',
    marginTop: 14,
    marginBottom: 5,
  },
  main: { flex: 1, padding: 28 },
});

function ClassicDocument({ content }: { content: ResumeContent }) {
  const v = visibleResume(content);
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.name}>{v.fullName || 'Your name'}</Text>
        {v.contactLine.length > 0 && <Text style={styles.contact}>{v.contactLine.join('  ·  ')}</Text>}
        <View style={styles.headerRule} />

        {v.summary && (
          <View>
            <Text style={styles.sectionTitle}>Professional Summary</Text>
            <Text>{v.summary}</Text>
          </View>
        )}
        {v.experience.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Work Experience</Text>
            {v.experience.map((e, i) => (
              <View key={i} style={styles.entry}>
                <View style={styles.row}>
                  <Text style={styles.bold}>{`${e.role} — ${e.organization}`}</Text>
                  {!!e.dates && <Text style={styles.muted}>{e.dates}</Text>}
                </View>
                {!!e.description && <Text>{e.description}</Text>}
              </View>
            ))}
          </View>
        )}
        {v.education.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Education</Text>
            {v.education.map((e, i) => (
              <View key={i} style={[styles.row, styles.entry]}>
                <Text>
                  <Text style={styles.bold}>{e.institution}</Text>
                  {` — ${e.degree}`}
                </Text>
                {!!e.year && <Text style={styles.muted}>{e.year}</Text>}
              </View>
            ))}
          </View>
        )}
        {v.skills.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Skills</Text>
            <Text>{v.skills.join(' · ')}</Text>
          </View>
        )}
        {v.projects.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Projects</Text>
            {v.projects.map((p, i) => (
              <View key={i} style={styles.entry}>
                <Text style={styles.bold}>
                  {p.name}
                  {!!p.url && <Text style={styles.muted}>{` — ${p.url}`}</Text>}
                </Text>
                {!!p.description && <Text>{p.description}</Text>}
              </View>
            ))}
          </View>
        )}
        {v.certifications.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Certifications</Text>
            {v.certifications.map((c, i) => (
              <Text key={i} style={styles.entry}>
                <Text style={styles.bold}>{c.name}</Text>
                {` — ${c.issuer}`}
                {!!c.year && <Text style={styles.muted}>{` (${c.year})`}</Text>}
                {!!c.url && <Text style={styles.muted}>{` — ${c.url}`}</Text>}
              </Text>
            ))}
          </View>
        )}
      </Page>
    </Document>
  );
}

function ModernDocument({ content }: { content: ResumeContent }) {
  const v = visibleResume(content);
  return (
    <Document>
      <Page size="A4" style={styles.modernPage}>
        <View style={styles.sidebar}>
          <Text style={styles.sidebarName}>{v.fullName || 'Your name'}</Text>
          {v.contactLine.map((line, i) => (
            <Text key={i} style={styles.sidebarContact}>{line}</Text>
          ))}
          {v.skills.length > 0 && (
            <View>
              <Text style={styles.sidebarTitle}>Skills</Text>
              {v.skills.map((s, i) => (
                <Text key={i} style={{ marginBottom: 2 }}>{s}</Text>
              ))}
            </View>
          )}
          {v.certifications.length > 0 && (
            <View>
              <Text style={styles.sidebarTitle}>Certifications</Text>
              {v.certifications.map((c, i) => (
                <View key={i} style={styles.entry}>
                  <Text style={styles.bold}>{c.name}</Text>
                  <Text style={styles.sidebarContact}>
                    {c.issuer}
                    {!!c.year && ` (${c.year})`}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
        <View style={styles.main}>
          {v.summary && (
            <View>
              <Text style={[styles.sectionTitle, { marginTop: 0 }]}>Professional Summary</Text>
              <Text>{v.summary}</Text>
            </View>
          )}
          {v.experience.length > 0 && (
            <View>
              <Text style={styles.sectionTitle}>Work Experience</Text>
              {v.experience.map((e, i) => (
                <View key={i} style={styles.entry}>
                  <View style={styles.row}>
                    <Text style={styles.bold}>{`${e.role} — ${e.organization}`}</Text>
                    {!!e.dates && <Text style={styles.muted}>{e.dates}</Text>}
                  </View>
                  {!!e.description && <Text>{e.description}</Text>}
                </View>
              ))}
            </View>
          )}
          {v.education.length > 0 && (
            <View>
              <Text style={styles.sectionTitle}>Education</Text>
              {v.education.map((e, i) => (
                <View key={i} style={[styles.row, styles.entry]}>
                  <Text>
                    <Text style={styles.bold}>{e.institution}</Text>
                    {` — ${e.degree}`}
                  </Text>
                  {!!e.year && <Text style={styles.muted}>{e.year}</Text>}
                </View>
              ))}
            </View>
          )}
          {v.projects.length > 0 && (
            <View>
              <Text style={styles.sectionTitle}>Projects</Text>
              {v.projects.map((p, i) => (
                <View key={i} style={styles.entry}>
                  <Text style={styles.bold}>
                    {p.name}
                    {!!p.url && <Text style={styles.muted}>{` — ${p.url}`}</Text>}
                  </Text>
                  {!!p.description && <Text>{p.description}</Text>}
                </View>
              ))}
            </View>
          )}
        </View>
      </Page>
    </Document>
  );
}

function safeFilename(title: string): string {
  const base = title.trim().replace(/[^\w\- ]+/g, '').replace(/\s+/g, '-').slice(0, 60);
  return `${base || 'resume'}.pdf`;
}

/** Generate the PDF from the current draft and trigger a browser download. No save is performed (FR-10). */
export async function downloadResumePdf(content: ResumeContent, template: TemplateId, title: string): Promise<void> {
  const doc = template === 'modern' ? <ModernDocument content={content} /> : <ClassicDocument content={content} />;
  const blob = await pdf(doc).toBlob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = safeFilename(title);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
