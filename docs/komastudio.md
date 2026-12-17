# Espace de travail « Koma Studio »

Le Studio gère deux blogs, chacun dans son espace de travail :

| Espace      | Adresse dans le Studio | Jeu de données | Types                     |
| ----------- | ---------------------- | -------------- | ------------------------- |
| Portfolio   | `/portfolio`           | `portfolio`    | `schemaTypes/blog/`       |
| Koma Studio | `/komastudio`          | `komastudio`   | `schemaTypes/komastudio/` |

Les deux jeux de types sont indépendants : modifier l'un ne change rien à l'autre. Le cahier des charges du blog Koma Studio est dans le dépôt du site (`frontend/docs/cahier-des-charges-blog.md`).

Le jeu `komastudio` est **public** : un document publié est lisible par l'API sans jeton. Ne rien y écrire de confidentiel. Un article programmé reste en brouillon jusqu'au jour de sa parution.

## Premier remplissage

Le fichier `seed/komastudio.ndjson` contient les cinq catégories, seize tags, les réglages du blog et une fiche auteur à compléter. À importer une fois, connecté à Sanity :

```bash
npx sanity dataset import seed/komastudio.ndjson komastudio --missing
```

`--missing` n'écrase aucun document existant. Après l'import, compléter la fiche auteur dans le Studio (photo, présentation courte, présentation) : elle est signalée incomplète tant que ce n'est pas fait.

## Aperçu d'un brouillon

Dans le menu d'actions d'un article (à côté de « Publier »), « Ouvrir l'aperçu » affiche le brouillon sur le site, avec le gabarit réel et la liste des points à corriger.

- Le lien est valable **une heure**. Il peut être transmis à un relecteur ; passé ce délai il renvoie une page introuvable.
- Le Studio ne contient aucun secret : l'action enregistre un document `previewAccess` (identifiant `apercu.<clé>`), que le site vérifie avec son jeton en lecture seule. Les documents expirés sont supprimés à chaque nouvelle ouverture.
- L'adresse du site vient de `SANITY_STUDIO_KOMASTUDIO_SITE_URL` (par défaut `https://www.komastudio.fr`).

## Fiche pour l'automatisation de rédaction

Jeu de données : `komastudio`. Type : `post`. **Créer un brouillon, ne jamais publier.**

| Champ             | Type                                | Règle                                                                                                                                     |
| ----------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `title`           | texte                               | obligatoire, 70 caractères au plus                                                                                                        |
| `slug.current`    | slug                                | obligatoire ; minuscules, chiffres, tirets ; interdits : `page`, `categorie`, `auteur`, `recherche`, `apercu`, `rss.xml`                  |
| `excerpt`         | texte                               | obligatoire, 200 caractères au plus                                                                                                       |
| `coverImage`      | image                               | obligatoire, avec `coverImage.alt` obligatoire                                                                                            |
| `body`            | tableau de blocs                    | voir plus bas                                                                                                                             |
| `author`          | référence                           | `author-karl-duponchel`                                                                                                                   |
| `category`        | référence                           | **une** catégorie existante (liste plus bas)                                                                                              |
| `tags`            | références                          | 0 à 5 tags **existants** ; ne jamais en créer                                                                                             |
| `relatedServices` | tableau de textes                   | 1 ou 2 parmi : `site-vitrine`, `e-commerce`, `developpement-sur-mesure`, `automatisation`, `hebergement-maintenance`, `referencement-seo` |
| `publishedAt`     | date et heure                       | obligatoire                                                                                                                               |
| `faq`             | tableau `{question, answer}`        | facultatif ; 2 à 8 entrées                                                                                                                |
| `sources`         | tableau `{label, url, consultedAt}` | obligatoire dès qu'un chiffre ou un fait externe est cité                                                                                 |
| `seo.title`       | texte                               | facultatif, 46 caractères au plus                                                                                                         |
| `seo.description` | texte                               | facultatif, 155 caractères au plus                                                                                                        |
| `language`        | texte                               | `fr`                                                                                                                                      |

Ne pas remplir : `updatedAt`, `relatedPosts`, `seo.canonical`, `seo.noindex`.

**Blocs autorisés dans `body`** :

- `block` : styles `normal`, `h2`, `h3`, `blockquote` ; listes `bullet`, `number` ; marques `strong`, `em`, `code` ; annotation `link` avec `href` (chemin interne comme `/services/site-vitrine`, ou adresse en `https`). Le premier intertitre est un `h2`. Pas de `h1`.
- `figure` : image avec `alt` obligatoire, `caption` facultative.
- `callout` : `{text}`, une à trois phrases.
- `serviceBox` : `{service, text?}`, deux au plus par article.
- `simpleTable` : `{caption, rows: [{cells: [...]}]}`, première ligne en en-tête.
- `codeBlock` : `{language, code}`.

**Catégories** : `category-creation-de-site`, `category-e-commerce`, `category-referencement-local`, `category-hebergement-et-maintenance`, `category-automatisation`.

**Tags** : les lire avec `*[_type == "tag"]{_id, title}` avant de rédiger.

**Règles de rédaction** (détail en section 8 du cahier) : réponse directe en 2 à 4 phrases en tête d'article ; 1 à 2 liens internes vers une fiche service ; chiffres sourcés ; troisième personne (« le studio ») et vouvoiement ; pas de superlatif ; jamais « conforme RGPD » ; aucun fait inventé.

## Changer l'adresse d'un article publié

Publier d'abord un document « Redirection » de l'ancienne adresse vers la nouvelle. Le Studio refuse le changement de slug tant que cette redirection n'existe pas.

## Variables d'environnement

| Variable                           | Rôle                        | Défaut       |
| ---------------------------------- | --------------------------- | ------------ |
| `SANITY_STUDIO_PROJECT_ID`         | projet Sanity               | —            |
| `SANITY_STUDIO_DATASET`            | jeu de l'espace Portfolio   | `portfolio`  |
| `SANITY_STUDIO_KOMASTUDIO_DATASET` | jeu de l'espace Koma Studio | `komastudio` |

Aucune variable nouvelle n'est à ajouter dans Dokploy si les valeurs par défaut conviennent.
