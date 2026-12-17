import {defineArrayMember, defineField, defineType} from 'sanity'
import {FORME_SLUG, imageAvecAlt, MESSAGE_SLUG} from './shared'

export default defineType({
  name: 'author',
  title: 'Auteur',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Nom',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Adresse (slug)',
      type: 'slug',
      options: {source: 'name'},
      validation: (Rule) =>
        Rule.required().custom((slug) =>
          !slug?.current || FORME_SLUG.test(slug.current) ? true : MESSAGE_SLUG,
        ),
    }),
    defineField({
      name: 'role',
      title: 'Rôle',
      description: 'Ex. « Fondateur de Koma Studio ».',
      type: 'string',
      validation: (Rule) => Rule.required().max(80),
    }),
    imageAvecAlt({name: 'photo', title: 'Photo', required: true}),
    defineField({
      name: 'shortBio',
      title: 'Présentation courte',
      description: 'Affichée sous chaque article. 160 caractères au plus.',
      type: 'text',
      rows: 2,
      validation: (Rule) => Rule.required().max(160),
    }),
    defineField({
      name: 'bio',
      title: 'Présentation',
      description:
        'Page auteur : parcours, expérience, et la façon dont les articles sont préparés et relus.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [{title: 'Paragraphe', value: 'normal'}],
          lists: [],
          marks: {
            decorators: [
              {title: 'Gras', value: 'strong'},
              {title: 'Italique', value: 'em'},
            ],
            annotations: [
              defineArrayMember({
                name: 'link',
                title: 'Lien',
                type: 'object',
                fields: [
                  defineField({
                    name: 'href',
                    title: 'Adresse',
                    type: 'url',
                    validation: (Rule) =>
                      Rule.required().uri({allowRelative: true, scheme: ['https', 'mailto']}),
                  }),
                ],
              }),
            ],
          },
        }),
      ],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'links',
      title: 'Profils publics',
      description:
        "Adresses de profils (LinkedIn, GitHub…). Servent à relier l'auteur à ses autres pages.",
      type: 'array',
      of: [defineArrayMember({type: 'url', validation: (Rule) => Rule.uri({scheme: ['https']})})],
      validation: (Rule) => Rule.unique(),
    }),
    defineField({name: 'seo', title: 'Référencement', type: 'seo'}),
  ],
  preview: {select: {title: 'name', subtitle: 'role', media: 'photo'}},
})
