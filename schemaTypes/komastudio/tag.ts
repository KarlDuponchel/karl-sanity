import {defineField, defineType} from 'sanity'
import {FORME_SLUG, MESSAGE_SLUG} from './shared'

/** Liste fermée : les tags se créent ici, jamais depuis un article. */
export default defineType({
  name: 'tag',
  title: 'Tag',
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
      title: 'Identifiant (slug)',
      type: 'slug',
      options: {source: 'title'},
      validation: (Rule) =>
        Rule.required().custom((slug) =>
          !slug?.current || FORME_SLUG.test(slug.current) ? true : MESSAGE_SLUG,
        ),
    }),
  ],
  preview: {select: {title: 'title', subtitle: 'slug.current'}},
})
