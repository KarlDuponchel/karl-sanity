import author from './author'
import blogSettings from './blogSettings'
import category from './category'
import {body, callout, codeBlock, figure, serviceBox, simpleTable} from './objects/body'
import seo from './objects/seo'
import post from './post'
import redirect from './redirect'
import tag from './tag'

/** Types du blog Koma Studio (jeu de données « komastudio »). Indépendants de ceux du portfolio. */
export const komastudioTypes = [
  post,
  author,
  category,
  tag,
  redirect,
  blogSettings,
  seo,
  body,
  figure,
  callout,
  serviceBox,
  simpleTable,
  codeBlock,
]
