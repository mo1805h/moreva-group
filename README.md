# MORÉVA GROUP — site web

Site vitrine d'un bureau d'architecture & construction, avec un espace admin pour tout modifier sans toucher au code.

- **Front** : React + Vite (pas de framework lourd), police Archivo auto-hébergée
- **Données & médias** : Supabase (projet `moreva-group`) — tables `site_settings`, `projects`, `project_media`, `messages`, bucket `media`
- **Hébergement** : GitHub Pages (workflow `.github/workflows/pages.yml`) ; `netlify.toml` prêt pour Netlify plus tard

## Pages

| Adresse | Contenu |
|---|---|
| `/` | Plein écran : image/vidéo d'accueil puis projets « à la une », manifeste, expertise, chiffres |
| `/projets` | Index des projets (grille ou liste, filtres par catégorie) |
| `/projets/:slug` | Fiche projet : couverture, données, texte, galerie photos/vidéos |
| `/expertise` | Services |
| `/studio` | Le bureau, chiffres clés, équipe |
| `/contact` | Coordonnées + formulaire (les messages arrivent dans l'admin) |
| `/admin` | Espace d'administration |

## Admin

- **Projets** : créer, réordonner, publier / brouillon, mettre « à la une », téléverser photos et vidéos (glisser-déposer), liens YouTube/Vimeo, légendes, couverture.
- **Contenu du site** : nom de l'entreprise, logo, couleur, textes d'accueil, studio, services, équipe, contact, réseaux, menu, SEO.
- **Messages** : demandes envoyées depuis le formulaire de contact.

Photos redimensionnées automatiquement avant envoi. Vidéos : 50 Mo max par fichier (sinon YouTube).

## Développement

```bash
npm install
npm run dev
```

Changer de nom de domaine plus tard : aucun changement de code, seulement la config d'hébergement (et `BASE_PATH` vide si le site est servi à la racine).
