import {defineField, defineType} from 'sanity'

const CHEMIN = /^\/[a-z0-9\-/._]*$/

export default defineType({
  name: 'redirect',
  title: 'Redirection',
  type: 'document',
  fields: [
    defineField({
      name: 'from',
      title: 'Ancienne adresse',
      description: 'Chemin seul, sans domaine. Ex. /blog/ancien-titre',
      type: 'string',
      validation: (Rule) =>
        Rule.required().custom(async (valeur, context) => {
          if (!valeur) return true
          if (!CHEMIN.test(valeur) || valeur.endsWith('/'))
            return 'Un chemin en minuscules, qui commence par / et sans barre finale.'
          const client = context.getClient({apiVersion: '2025-02-19'})
          const id = context.document?._id.replace(/^drafts\./, '') ?? ''
          const doublons = await client.fetch<number>(
            'count(*[_type == "redirect" && from == $from && !(_id in [$id, "drafts." + $id])])',
            {from: valeur, id},
          )
          return doublons > 0 ? 'Une redirection existe déjà pour cette adresse.' : true
        }),
    }),
    defineField({
      name: 'to',
      title: 'Nouvelle adresse',
      description: 'Chemin interne (ex. /blog/nouveau-titre) ou adresse complète en https.',
      type: 'string',
      validation: (Rule) =>
        Rule.required().custom(async (valeur, context) => {
          if (!valeur) return true
          const interne = CHEMIN.test(valeur) && (valeur === '/' || !valeur.endsWith('/'))
          if (!interne && !/^https:\/\/\S+$/.test(valeur))
            return 'Un chemin interne ou une adresse en https.'
          if (valeur === (context.document as {from?: string} | undefined)?.from)
            return 'La redirection pointe sur elle-même.'
          // Pas de chaîne : la destination ne doit pas être elle-même redirigée.
          const client = context.getClient({apiVersion: '2025-02-19'})
          const chaine = await client.fetch<number>(
            'count(*[_type == "redirect" && from == $to])',
            {to: valeur},
          )
          return chaine > 0
            ? "Cette destination est elle-même redirigée : pointez directement vers l'adresse finale."
            : true
        }),
    }),
    defineField({
      name: 'permanent',
      title: 'Définitive (301)',
      description: 'À décocher seulement pour une redirection temporaire (302).',
      type: 'boolean',
      initialValue: true,
    }),
  ],
  preview: {
    select: {title: 'from', subtitle: 'to'},
    prepare: ({title, subtitle}) => ({title, subtitle: `→ ${subtitle}`}),
  },
})
