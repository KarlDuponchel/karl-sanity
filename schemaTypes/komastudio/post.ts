import {defineArrayMember, defineField, defineType} from 'sanity'
import {FORME_SLUG, imageAvecAlt, MESSAGE_SLUG, SERVICES} from './shared'

/** Mots réservés par les routes du blog : un article ne peut pas porter ces adresses. */
const SLUGS_RESERVES = ['page', 'categorie', 'auteur', 'recherche', 'apercu', 'rss.xml']

export default defineType({
  name: 'post',
  title: 'Article',
  type: 'document',
  groups: [
    {name: 'contenu', title: 'Contenu', default: true},
    {name: 'classement', title: 'Classement et liens'},
    {name: 'seo', title: 'Référencement'},
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Titre',
      description: 'Reprend la question du lecteur. 70 caractères au plus.',
      type: 'string',
      group: 'contenu',
      validation: (Rule) => Rule.required().max(70),
    }),
    defineField({
      name: 'slug',
      title: 'Adresse (slug)',
      description:
        "Une adresse publiée ne change plus. Pour la changer, publiez d'abord une redirection.",
      type: 'slug',
      group: 'contenu',
      options: {source: 'title', maxLength: 80},
      validation: (Rule) =>
        Rule.required().custom(async (slug, context) => {
          const courant = slug?.current
          if (!courant) return true
          if (!FORME_SLUG.test(courant)) return MESSAGE_SLUG
          if (SLUGS_RESERVES.includes(courant))
            return `« ${courant} » est une adresse réservée par le blog.`

          // Si l'article est déjà publié sous une autre adresse, une redirection doit exister.
          const id = context.document?._id.replace(/^drafts\./, '')
          if (!id) return true
          const client = context.getClient({apiVersion: '2025-02-19'})
          const publie = await client.fetch<string | null>('*[_id == $id][0].slug.current', {id})
          if (!publie || publie === courant) return true
          const redirections = await client.fetch<number>(
            'count(*[_type == "redirect" && from == $from && !(_id in path("drafts.**"))])',
            {from: `/blog/${publie}`},
          )
          return redirections > 0
            ? true
            : `Cet article est déjà en ligne à l'adresse /blog/${publie}. Publiez d'abord une redirection de /blog/${publie} vers /blog/${courant}.`
        }),
    }),
    defineField({
      name: 'excerpt',
      title: 'Extrait',
      description: 'Affiché dans les listes et le flux. 200 caractères au plus.',
      type: 'text',
      rows: 3,
      group: 'contenu',
      validation: (Rule) => Rule.required().max(200),
    }),
    {
      ...imageAvecAlt({name: 'coverImage', title: 'Image de couverture', required: true}),
      group: 'contenu',
    },
    defineField({name: 'body', title: 'Contenu', type: 'body', group: 'contenu'}),
    defineField({
      name: 'faq',
      title: 'Questions fréquentes',
      description: "Facultatif. 2 à 8 questions, affichées en fin d'article.",
      type: 'array',
      group: 'contenu',
      of: [
        defineArrayMember({
          name: 'faqItem',
          title: 'Question',
          type: 'object',
          fields: [
            defineField({
              name: 'question',
              title: 'Question',
              type: 'string',
              validation: (Rule) => Rule.required().max(160),
            }),
            defineField({
              name: 'answer',
              title: 'Réponse',
              type: 'text',
              rows: 4,
              validation: (Rule) => Rule.required().max(800),
            }),
          ],
          preview: {select: {title: 'question', subtitle: 'answer'}},
        }),
      ],
      validation: (Rule) =>
        Rule.custom((questions: unknown[] | undefined) =>
          !questions?.length || (questions.length >= 2 && questions.length <= 8)
            ? true
            : 'Entre 2 et 8 questions, ou aucune.',
        ),
    }),
    defineField({
      name: 'sources',
      title: 'Sources',
      description: "Obligatoire dès qu'un chiffre ou un fait externe est cité dans l'article.",
      type: 'array',
      group: 'contenu',
      of: [
        defineArrayMember({
          name: 'source',
          title: 'Source',
          type: 'object',
          fields: [
            defineField({
              name: 'label',
              title: 'Libellé',
              description: 'Organisme et titre du document.',
              type: 'string',
              validation: (Rule) => Rule.required().max(200),
            }),
            defineField({
              name: 'url',
              title: 'Adresse',
              type: 'url',
              validation: (Rule) => Rule.required().uri({scheme: ['https', 'http']}),
            }),
            defineField({
              name: 'consultedAt',
              title: 'Consultée le',
              type: 'date',
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {select: {title: 'label', subtitle: 'url'}},
        }),
      ],
    }),

    defineField({
      name: 'author',
      title: 'Auteur',
      type: 'reference',
      to: [{type: 'author'}],
      group: 'classement',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'Catégorie',
      description: 'Une seule.',
      type: 'reference',
      to: [{type: 'category'}],
      group: 'classement',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'tags',
      title: 'Tags',
      description: 'À choisir dans la liste existante. 5 au plus.',
      type: 'array',
      group: 'classement',
      of: [
        defineArrayMember({type: 'reference', to: [{type: 'tag'}], options: {disableNew: true}}),
      ],
      validation: (Rule) => Rule.max(5).unique(),
    }),
    defineField({
      name: 'relatedServices',
      title: 'Services liés',
      description: "1 ou 2. Ils alimentent l'encadré service de l'article.",
      type: 'array',
      group: 'classement',
      of: [defineArrayMember({type: 'string'})],
      options: {list: SERVICES},
      validation: (Rule) => Rule.required().min(1).max(2).unique(),
    }),
    defineField({
      name: 'relatedPosts',
      title: 'Articles liés',
      description: 'Facultatif, 3 au plus. Sinon le site les choisit par tags, puis par catégorie.',
      type: 'array',
      group: 'classement',
      of: [defineArrayMember({type: 'reference', to: [{type: 'post'}]})],
      validation: (Rule) => Rule.max(3).unique(),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Date de parution',
      description:
        "Affichée sur l'article. Pour programmer un article, le laisser en brouillon jusqu'au jour J.",
      type: 'datetime',
      group: 'classement',
      initialValue: () => new Date().toISOString(),
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'updatedAt',
      title: 'Dernière mise à jour',
      description: "À renseigner seulement lors d'une vraie mise à jour de fond.",
      type: 'datetime',
      group: 'classement',
      validation: (Rule) =>
        Rule.min(Rule.valueOfField('publishedAt')).error('Antérieure à la date de parution.'),
    }),

    defineField({name: 'seo', title: 'Référencement', type: 'seo', group: 'seo'}),
    defineField({
      name: 'language',
      title: 'Langue',
      type: 'string',
      initialValue: 'fr',
      hidden: true,
      readOnly: true,
    }),
  ],
  orderings: [
    {
      title: "Parution, récents d'abord",
      name: 'parution',
      by: [{field: 'publishedAt', direction: 'desc'}],
    },
  ],
  preview: {
    select: {title: 'title', categorie: 'category.title', date: 'publishedAt', media: 'coverImage'},
    prepare: ({title, categorie, date, media}) => ({
      title,
      subtitle: [categorie, date ? new Date(date).toLocaleDateString('fr-FR') : null]
        .filter(Boolean)
        .join(' · '),
      media,
    }),
  },
})
