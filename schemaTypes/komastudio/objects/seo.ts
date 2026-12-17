import {defineField, defineType} from 'sanity'

/** Champs SEO facultatifs : laissés vides, le site prend les valeurs par défaut indiquées. */
export default defineType({
  name: 'seo',
  title: 'Référencement',
  type: 'object',
  options: {collapsible: true, collapsed: true},
  fields: [
    defineField({
      name: 'title',
      title: 'Titre SEO',
      description:
        'Balise title, sans « — Koma Studio ». 46 caractères au plus. Vide : le titre est repris.',
      type: 'string',
      validation: (Rule) => Rule.max(46),
    }),
    defineField({
      name: 'description',
      title: 'Meta description',
      description: "155 caractères au plus. Vide : l'extrait (ou la description) est repris.",
      type: 'text',
      rows: 3,
      validation: (Rule) => Rule.max(155),
    }),
    defineField({
      name: 'ogImage',
      title: 'Image de partage (Open Graph)',
      description: "1200 × 630. Vide : l'image de couverture, recadrée.",
      type: 'image',
      options: {hotspot: true},
    }),
    defineField({
      name: 'canonical',
      title: 'Adresse canonique',
      description:
        "À remplir seulement si ce contenu a sa version de référence ailleurs. Vide : l'adresse de la page.",
      type: 'url',
      validation: (Rule) => Rule.uri({scheme: ['https']}),
    }),
    defineField({
      name: 'noindex',
      title: 'Ne pas indexer',
      description:
        'La page reste en ligne mais sort des moteurs de recherche, du plan du site et du flux.',
      type: 'boolean',
      initialValue: false,
    }),
  ],
})
