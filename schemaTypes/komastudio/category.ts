import {defineField, defineType} from 'sanity'
import {FORME_SLUG, MESSAGE_SLUG, SERVICES} from './shared'

export default defineType({
  name: 'category',
  title: 'Catégorie',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Titre',
      type: 'string',
      validation: (Rule) => Rule.required().max(40),
    }),
    defineField({
      name: 'slug',
      title: 'Adresse (slug)',
      description: 'Une adresse publiée ne change plus sans redirection.',
      type: 'slug',
      options: {source: 'title'},
      validation: (Rule) =>
        Rule.required().custom((slug) =>
          !slug?.current || FORME_SLUG.test(slug.current) ? true : MESSAGE_SLUG,
        ),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      description: 'Affichée en tête de la page catégorie. 2 à 4 phrases.',
      type: 'text',
      rows: 4,
      validation: (Rule) => Rule.required().min(80).max(400),
    }),
    defineField({
      name: 'relatedService',
      title: 'Service lié par défaut',
      description: "Sert à l'encadré service des articles qui n'en désignent pas.",
      type: 'string',
      options: {list: SERVICES},
      validation: (Rule) => Rule.required(),
    }),
    defineField({name: 'seo', title: 'Référencement', type: 'seo'}),
  ],
  preview: {select: {title: 'title', subtitle: 'relatedService'}},
})
