import {defineArrayMember, defineField, defineType} from 'sanity'
import {SERVICES} from '../shared'

/** Image dans le corps de l'article : texte alternatif obligatoire, légende facultative. */
export const figure = defineType({
  name: 'figure',
  title: 'Image',
  type: 'image',
  options: {hotspot: true},
  fields: [
    defineField({
      name: 'alt',
      title: 'Texte alternatif',
      description: "Décrit l'image pour qui ne la voit pas. Une phrase, sans « image de ».",
      type: 'string',
      validation: (Rule) => Rule.max(160),
    }),
    defineField({
      name: 'caption',
      title: 'Légende',
      type: 'string',
      validation: (Rule) => Rule.max(200),
    }),
  ],
  validation: (Rule) =>
    Rule.custom((valeur: {asset?: unknown; alt?: string} | undefined) => {
      if (!valeur?.asset) return "L'image est obligatoire."
      return valeur.alt?.trim() ? true : 'Le texte alternatif est obligatoire.'
    }),
})

/** Encadré « à retenir » : la réponse courte à la question du passage. */
export const callout = defineType({
  name: 'callout',
  title: 'Encadré « à retenir »',
  type: 'object',
  fields: [
    defineField({
      name: 'text',
      title: 'Texte',
      description: 'Une à trois phrases, compréhensibles hors contexte.',
      type: 'text',
      rows: 3,
      validation: (Rule) => Rule.required().max(400),
    }),
  ],
  preview: {select: {title: 'text'}, prepare: ({title}) => ({title, subtitle: 'À retenir'})},
})

/** Encadré vers une fiche service du site. Deux au plus par article. */
export const serviceBox = defineType({
  name: 'serviceBox',
  title: 'Encadré service',
  type: 'object',
  fields: [
    defineField({
      name: 'service',
      title: 'Service',
      type: 'string',
      options: {list: SERVICES},
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'text',
      title: "Phrase d'accroche",
      description: 'Facultative. Vide : la phrase de la fiche service.',
      type: 'string',
      validation: (Rule) => Rule.max(160),
    }),
  ],
  preview: {
    select: {title: 'service', subtitle: 'text'},
    prepare: ({title, subtitle}) => ({title: `Service : ${title}`, subtitle}),
  },
})

export const codeBlock = defineType({
  name: 'codeBlock',
  title: 'Bloc de code',
  type: 'object',
  fields: [
    defineField({
      name: 'language',
      title: 'Langage',
      type: 'string',
      options: {list: ['html', 'css', 'javascript', 'typescript', 'php', 'bash', 'json', 'texte']},
      initialValue: 'texte',
    }),
    defineField({
      name: 'code',
      title: 'Code',
      type: 'text',
      rows: 8,
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {select: {title: 'code', subtitle: 'language'}},
})

/** Tableau simple : la première ligne sert d'en-tête. */
export const simpleTable = defineType({
  name: 'simpleTable',
  title: 'Tableau',
  type: 'object',
  fields: [
    defineField({
      name: 'caption',
      title: 'Légende',
      description: 'Dit ce que le tableau compare.',
      type: 'string',
      validation: (Rule) => Rule.required().max(120),
    }),
    defineField({
      name: 'rows',
      title: 'Lignes',
      description:
        "La première ligne est l'en-tête. Toutes les lignes ont le même nombre de cellules.",
      type: 'array',
      of: [
        defineArrayMember({
          name: 'row',
          title: 'Ligne',
          type: 'object',
          fields: [
            defineField({
              name: 'cells',
              title: 'Cellules',
              type: 'array',
              of: [defineArrayMember({type: 'string'})],
            }),
          ],
          preview: {
            select: {cells: 'cells'},
            prepare: ({cells}) => ({title: (cells ?? []).join(' | ')}),
          },
        }),
      ],
      validation: (Rule) =>
        Rule.required()
          .min(2)
          .custom((lignes: {cells?: string[]}[] | undefined) => {
            const tailles = new Set((lignes ?? []).map((ligne) => ligne.cells?.length ?? 0))
            if (tailles.has(0)) return 'Une ligne est vide.'
            return tailles.size <= 1
              ? true
              : "Les lignes n'ont pas toutes le même nombre de cellules."
          }),
    }),
  ],
  preview: {select: {title: 'caption'}, prepare: ({title}) => ({title, subtitle: 'Tableau'})},
})

/**
 * Corps d'un article. Seuls ces blocs existent : pas de HTML libre, pas d'intégration tierce.
 * Le titre de niveau 1 est celui de l'article ; le corps commence au niveau 2.
 */
export const body = defineType({
  name: 'body',
  title: 'Contenu',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        {title: 'Paragraphe', value: 'normal'},
        {title: 'Titre 2', value: 'h2'},
        {title: 'Titre 3', value: 'h3'},
        {title: 'Citation', value: 'blockquote'},
      ],
      lists: [
        {title: 'Liste à puces', value: 'bullet'},
        {title: 'Liste numérotée', value: 'number'},
      ],
      marks: {
        decorators: [
          {title: 'Gras', value: 'strong'},
          {title: 'Italique', value: 'em'},
          {title: 'Code', value: 'code'},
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
                description:
                  'Lien interne : chemin seul (ex. /services/site-vitrine). Lien externe : adresse en https.',
                type: 'url',
                validation: (Rule) =>
                  Rule.required().uri({allowRelative: true, scheme: ['https', 'mailto']}),
              }),
            ],
          }),
        ],
      },
    }),
    defineArrayMember({type: 'figure'}),
    defineArrayMember({type: 'callout'}),
    defineArrayMember({type: 'serviceBox'}),
    defineArrayMember({type: 'simpleTable'}),
    defineArrayMember({type: 'codeBlock'}),
  ],
  validation: (Rule) =>
    Rule.required().custom((blocs: {_type: string; style?: string}[] | undefined) => {
      const liste = blocs ?? []
      if (liste.filter((bloc) => bloc._type === 'serviceBox').length > 2)
        return 'Deux encadrés service au plus par article.'
      const premierTitre = liste.find(
        (bloc) => bloc._type === 'block' && (bloc.style === 'h2' || bloc.style === 'h3'),
      )
      if (premierTitre?.style === 'h3')
        return 'Le premier intertitre doit être un Titre 2 : pas de Titre 3 sans Titre 2 avant lui.'
      return true
    }),
})
