import {useState} from 'react'
import {useClient, type DocumentActionComponent} from 'sanity'

/**
 * « Ouvrir l'aperçu » : affiche le brouillon sur le site, avec le gabarit réel.
 *
 * Aucun secret dans le Studio. L'action enregistre un document `previewAccess` dont
 * l'identifiant contient une clé aléatoire ; le site vérifie son existence avec son jeton
 * en lecture seule. Le lien cesse de fonctionner au bout d'une heure.
 */
const SITE = (process.env.SANITY_STUDIO_KOMASTUDIO_SITE_URL || 'https://www.komastudio.fr').replace(
  /\/+$/,
  '',
)
const DUREE = 60 * 60 * 1000

function nouvelleCle(): string {
  const octets = crypto.getRandomValues(new Uint8Array(24))
  return Array.from(octets, (octet) => octet.toString(16).padStart(2, '0')).join('')
}

export const ouvrirApercu: DocumentActionComponent = ({id, draft, published}) => {
  const client = useClient({apiVersion: '2025-02-19'})
  const [enCours, setEnCours] = useState(false)

  return {
    label: enCours ? 'Ouverture…' : 'Ouvrir l’aperçu',
    title: 'Affiche le brouillon sur le site. Le lien est valable une heure.',
    disabled: enCours || (!draft && !published),
    onHandle: async () => {
      // Onglet ouvert tout de suite, pendant le clic : sinon le navigateur le bloque.
      const onglet = window.open('', '_blank')
      if (onglet) onglet.opener = null
      setEnCours(true)
      try {
        const cle = nouvelleCle()
        await client.create({
          _id: `apercu.${cle}`,
          _type: 'previewAccess',
          document: id,
          expiresAt: new Date(Date.now() + DUREE).toISOString(),
        })
        const adresse = `${SITE}/blog/apercu/${encodeURIComponent(id)}?cle=${cle}`
        if (onglet) onglet.location.href = adresse
        else window.location.assign(adresse)
        // Ménage des liens expirés, sans bloquer l'ouverture.
        client
          .delete({query: '*[_type == "previewAccess" && dateTime(expiresAt) < dateTime(now())]'})
          .catch(() => undefined)
      } catch (erreur) {
        onglet?.close()
        console.error('Aperçu impossible :', erreur)
        window.alert(
          'L’aperçu n’a pas pu être ouvert. Réessayez ; si le problème dure, vérifiez vos droits sur le jeu de données.',
        )
      } finally {
        setEnCours(false)
      }
    },
  }
}
