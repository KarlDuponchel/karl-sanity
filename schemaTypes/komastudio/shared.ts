/**
 * Éléments partagés par les types du blog Koma Studio
 * (cahier des charges : komastudio/frontend/docs/cahier-des-charges-blog.md).
 */
import {defineField} from 'sanity'

/** Fiches service du site : identifiants de frontend/src/content/services. Liste fermée. */
export const SERVICES = [
  {title: 'Site vitrine', value: 'site-vitrine'},
  {title: 'E-commerce', value: 'e-commerce'},
  {title: 'Développement sur mesure', value: 'developpement-sur-mesure'},
  {title: 'Automatisation', value: 'automatisation'},
  {title: 'Hébergement et maintenance', value: 'hebergement-maintenance'},
  {title: 'Référencement SEO', value: 'referencement-seo'},
]

/** Minuscules, chiffres et tirets : la forme des adresses du site. */
export const FORME_SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
export const MESSAGE_SLUG =
  'Minuscules, chiffres et tirets uniquement (ex. « creer-un-site-a-rouen »).'

interface ImageAvecAlt {
  asset?: unknown
  alt?: string
}

/** Image dont le texte alternatif est obligatoire dès qu'un fichier est choisi. */
export function imageAvecAlt(options: {
  name: string
  title: string
  description?: string
  required?: boolean
}) {
  return defineField({
    name: options.name,
    title: options.title,
    description: options.description,
    type: 'image',
    options: {hotspot: true},
    fields: [
      defineField({
        name: 'alt',
        title: 'Texte alternatif',
        description:
          "Décrit l'image pour qui ne la voit pas (lecteur d'écran, moteur de recherche). Une phrase, sans « image de ».",
        type: 'string',
        validation: (Rule) => Rule.max(160),
      }),
    ],
    validation: (Rule) =>
      Rule.custom((valeur: ImageAvecAlt | undefined) => {
        if (!valeur?.asset) return options.required ? "L'image est obligatoire." : true
        return valeur.alt?.trim() ? true : 'Le texte alternatif est obligatoire.'
      }),
  })
}
