<?php
// Lancer : npm run test:php  (affiche OK si tout passe)
declare(strict_types=1);

require __DIR__ . '/../public/contact-lib.php';

function check(bool $ok, string $nom): void
{
    if (!$ok) {
        throw new RuntimeException("ÉCHEC : $nom");
    }
}

// Faux envoi : enregistre ses arguments au lieu d'envoyer un mail.
function faux_envoi(bool $resultat, array &$appels): callable
{
    return function (string $to, string $subject, string $body, string $headers) use ($resultat, &$appels): bool {
        $appels[] = compact('to', 'subject', 'body', 'headers');
        return $resultat;
    };
}

$valide = [
    'nom' => 'Zoé Lefèvre',
    'email' => 'zoe@exemple.fr',
    'telephone' => '06 12 34 56 78',
    'sujet' => 'commercant',
    'message' => 'Bonjour',
    'site_web' => '',
];

// accepts_valid
$d = miel_validate($valide);
check($d !== null && $d['sujet'] === 'commercant', 'accepts_valid');

// rejects_header_injection
check(miel_validate(['email' => "a@b.fr\r\nBcc: x@y.fr"] + $valide) === null, 'rejects_header_injection (email)');
check(miel_validate(['nom' => "Zoé\r\nBcc: x@y.fr"] + $valide) === null, 'rejects_header_injection (nom)');

// rejects_missing_or_too_long
check(miel_validate(['nom' => ''] + $valide) === null, 'rejects_missing (nom vide)');
check(miel_validate([]) === null, 'rejects_missing (rien)');
check(miel_validate(['email' => ['x@y.fr']] + $valide) === null, 'rejects_missing (tableau au lieu de texte)');
check(miel_validate(['message' => str_repeat('é', 5001)] + $valide) === null, 'rejects_too_long (5001)');
check(miel_validate(['message' => str_repeat('é', 5000)] + $valide) !== null, 'accepts_5000');
check(miel_validate(['telephone' => '<script>'] + $valide) === null, 'rejects_bad_phone');

// crlf_counts_as_one : le navigateur compte un retour à la ligne pour 1 caractère (maxlength),
// mais l'envoie en \r\n ; 1000 lignes de 4 lettres = 4999 caractères pour le navigateur
$lignes = implode("\r\n", array_fill(0, 1000, 'abcd'));
check(miel_validate(['message' => $lignes] + $valide) !== null, 'crlf_counts_as_one');

// unknown_subject_becomes_autre
check(miel_validate(['sujet' => 'xyz'] + $valide)['sujet'] === 'autre', 'unknown_subject_becomes_autre');

// encodes_utf8_subject
$m = miel_build_mail(miel_validate($valide));
check(str_starts_with($m['subject'], '=?UTF-8?B?'), 'encodes_utf8_subject (préfixe)');
check(
    base64_decode(substr($m['subject'], 10, -2)) === '[Site miel] Je suis commerçant (dépôt-vente) — Zoé Lefèvre',
    'encodes_utf8_subject (contenu)'
);
check(str_contains($m['headers'], 'Reply-To: zoe@exemple.fr'), 'encodes_utf8_subject (Reply-To)');
check(str_contains($m['headers'], 'charset=UTF-8'), 'encodes_utf8_subject (charset)');
check($m['to'] === 'miel@alexis-vuadelle.com', 'encodes_utf8_subject (destinataire)');
check(str_contains($m['body'], 'Bonjour') && str_contains($m['body'], '06 12 34 56 78'), 'body_has_message_and_phone');

// long_line_wrapped : les serveurs mail refusent les lignes de plus de 998 caractères
$long = miel_build_mail(miel_validate(['message' => str_repeat('é', 5000)] + $valide));
check(max(array_map('strlen', preg_split('/\r?\n/', $long['body']))) <= 998, 'long_line_wrapped');
check(str_contains($long['headers'], 'Content-Transfer-Encoding: quoted-printable'), 'long_line_wrapped (encodage)');
check(
    str_contains(quoted_printable_decode($long['body']), str_repeat('é', 5000)),
    'long_line_wrapped (message intact)'
);

// get_redirects_home
$appels = [];
check(miel_handle('GET', [], faux_envoi(true, $appels)) === '/' && $appels === [], 'get_redirects_home');

// honeypot_fakes_success
$appels = [];
check(
    miel_handle('POST', ['site_web' => 'http://spam'] + $valide, faux_envoi(true, $appels)) === '/merci/' && $appels === [],
    'honeypot_fakes_success'
);

// invalid_goes_to_error
$appels = [];
check(
    miel_handle('POST', ['email' => 'pas-un-mail'] + $valide, faux_envoi(true, $appels)) === '/erreur/' && $appels === [],
    'invalid_goes_to_error'
);

// send_failure_goes_to_error
$appels = [];
check(miel_handle('POST', $valide, faux_envoi(false, $appels)) === '/erreur/', 'send_failure_goes_to_error');

// success_goes_to_merci
$appels = [];
check(
    miel_handle('POST', $valide, faux_envoi(true, $appels)) === '/merci/'
        && count($appels) === 1 && $appels[0]['to'] === 'miel@alexis-vuadelle.com',
    'success_goes_to_merci'
);

echo "OK\n";
