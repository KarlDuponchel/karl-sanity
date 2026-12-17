import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'
import {komastudioTypes} from './schemaTypes/komastudio'
import {ouvrirApercu} from './schemaTypes/komastudio/actions/ouvrirApercu'
import {ID_REGLAGES, structureKomastudio} from './structure'

const projectId = process.env.SANITY_STUDIO_PROJECT_ID!

/**
 * Deux espaces de travail, un par site, chacun sur son jeu de données et avec ses propres types.
 * Modifier l'un ne touche pas l'autre.
 */
export default defineConfig([
  {
    name: 'default',
    title: 'Portfolio',
    basePath: '/portfolio',

    projectId,
    dataset: process.env.SANITY_STUDIO_DATASET || 'portfolio',

    plugins: [structureTool({}), visionTool()],

    schema: {
      types: schemaTypes,
    },
  },
  {
    name: 'komastudio',
    title: 'Koma Studio',
    basePath: '/komastudio',

    projectId,
    dataset: process.env.SANITY_STUDIO_KOMASTUDIO_DATASET || 'komastudio',

    plugins: [structureTool({structure: structureKomastudio}), visionTool()],

    schema: {
      types: komastudioTypes,
      // « Réglages du blog » est un document unique : on ne le propose pas dans « Nouveau document ».
      templates: (modeles) => modeles.filter((modele) => modele.schemaType !== 'blogSettings'),
    },

    document: {
      // Ni duplication ni suppression pour le document unique.
      actions: (actions, {schemaType}) => {
        if (schemaType === 'blogSettings') {
          return actions.filter(
            ({action}) => action !== 'duplicate' && action !== 'delete' && action !== 'unpublish',
          )
        }
        // Chaque article peut être relu sur le site avant publication.
        return schemaType === 'post' ? [...actions, ouvrirApercu] : actions
      },
      newDocumentOptions: (options) =>
        options.filter(
          (option) => option.templateId !== ID_REGLAGES && option.templateId !== 'blogSettings',
        ),
    },
  },
])
