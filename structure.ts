import type {StructureResolver} from 'sanity/structure'

/** Identifiant fixe du document unique « Réglages du blog ». */
export const ID_REGLAGES = 'blogSettings'

/** Navigation de l'espace « Koma Studio ». */
export const structureKomastudio: StructureResolver = (S) =>
  S.list()
    .title('Blog Koma Studio')
    .items([
      S.documentTypeListItem('post').title('Articles'),
      S.divider(),
      S.documentTypeListItem('category').title('Catégories'),
      S.documentTypeListItem('tag').title('Tags'),
      S.documentTypeListItem('author').title('Auteurs'),
      S.divider(),
      S.documentTypeListItem('redirect').title('Redirections'),
      S.listItem()
        .title('Réglages du blog')
        .id(ID_REGLAGES)
        .child(S.document().schemaType('blogSettings').documentId(ID_REGLAGES)),
    ])
