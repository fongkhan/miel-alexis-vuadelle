<?php
// Fonctions pures du formulaire de contact, testées par tests/contact.test.php.
declare(strict_types=1);

const MIEL_TO = 'miel@alexis-vuadelle.com';
// Mêmes valeurs et libellés que la liste « Sujet » de src/pages/index.astro.
const MIEL_SUJETS = [
    'question' => 'Une question sur le miel',
    'commande' => 'Commander du miel',
    'commercant' => 'Je suis commerçant (dépôt-vente)',
    'autre' => 'Autre',
];

/** Champs nettoyés, ou null si le formulaire n'est pas valable. */
function miel_validate(array $post): ?array
{
    $champ = fn(string $k): ?string => isset($post[$k]) && is_string($post[$k]) ? trim($post[$k]) : null;
    $nom = $champ('nom');
    $email = $champ('email');
    $telephone = $champ('telephone') ?? '';
    $sujet = $champ('sujet') ?? '';
    $message = $champ('message');
    if ($message !== null) {
        // Le navigateur envoie les retours à la ligne en \r\n mais les compte pour 1 (maxlength).
        $message = str_replace("\r\n", "\n", $message);
    }

    if ($nom === null || $email === null || $message === null) {
        return null;
    }
    // Nom et e-mail sur une seule ligne : empêche d'ajouter des en-têtes au mail.
    if (!preg_match('/^[^\r\n]{1,100}$/uD', $nom)) {
        return null;
    }
    if (preg_match('/[\r\n]/', $email) || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
        return null;
    }
    if (!preg_match('/^[0-9 +().-]{0,30}$/D', $telephone)) {
        return null;
    }
    if (!preg_match('/^.{1,5000}$/suD', $message)) {
        return null;
    }

    return [
        'nom' => $nom,
        'email' => $email,
        'telephone' => $telephone,
        'sujet' => array_key_exists($sujet, MIEL_SUJETS) ? $sujet : 'autre',
        'message' => $message,
    ];
}

/** Destinataire, sujet, corps et en-têtes prêts pour mail(). */
function miel_build_mail(array $d): array
{
    $libelle = MIEL_SUJETS[$d['sujet']];
    $corps = "Nom : {$d['nom']}\n"
        . "E-mail : {$d['email']}\n"
        . 'Téléphone : ' . ($d['telephone'] !== '' ? $d['telephone'] : '—') . "\n"
        . "Sujet : $libelle\n\n"
        . $d['message'] . "\n";

    return [
        'to' => MIEL_TO,
        'subject' => '=?UTF-8?B?' . base64_encode("[Site miel] $libelle — {$d['nom']}") . '?=',
        // quoted-printable coupe les lignes trop longues pour les serveurs mail
        'body' => quoted_printable_encode($corps),
        'headers' => implode("\r\n", [
            'From: ' . MIEL_TO,
            'Reply-To: ' . $d['email'],
            'MIME-Version: 1.0',
            'Content-Type: text/plain; charset=UTF-8',
            'Content-Transfer-Encoding: quoted-printable',
        ]),
    ];
}

/** Traite une requête et renvoie la page vers laquelle rediriger le visiteur. */
function miel_handle(string $method, array $post, callable $send): string
{
    if ($method !== 'POST') {
        return '/';
    }
    if (($post['site_web'] ?? '') !== '') {
        return '/merci/'; // robot : on fait comme si c'était parti
    }
    $d = miel_validate($post);
    if ($d === null) {
        return '/erreur/';
    }
    $m = miel_build_mail($d);
    return $send($m['to'], $m['subject'], $m['body'], $m['headers']) ? '/merci/' : '/erreur/';
}
