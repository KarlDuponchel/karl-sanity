import {defineField, defineType} from 'sanity'

/** Document unique : réglages généraux du blog. */
export default defineType({
  name: 'blogSettings',
  title: 'Réglages du blog',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Titre du blog',
      description: 'Titre de la page /blog.',
      type: 'string',
      validation: (Rule) => Rule.required().max(60),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      description: 'Chapô de la page /blog et meta description. 155 caractères au plus.',
      type: 'text',
      rows: 3,
      validation: (Rule) => Rule.required().max(155),
    }),
    defineField({
      name: 'defaultOgImage',
      title: 'Image de partage par défaut',
      description: '1200 × 630. Utilisée par les pages liste, catégorie et auteur.',
      type: 'image',
    }),
    defineField({
      name: 'endCallTitle',
      title: "Appel de fin d'article : titre",
      type: 'string',
      validation: (Rule) => Rule.max(80),
    }),
    defineField({
      name: 'endCallText',
      title: "Appel de fin d'article : texte",
      description: 'Ton sobre, à la troisième personne (« le studio »), sans superlatif.',
      type: 'text',
      rows: 3,
      validation: (Rule) => Rule.max(240),
    }),
  ],
  preview: {prepare: () => ({title: 'Réglages du blog'})},
})
