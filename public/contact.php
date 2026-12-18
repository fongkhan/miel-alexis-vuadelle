<?php
// Reçoit le formulaire de contact et redirige vers /merci/ ou /erreur/.
declare(strict_types=1);

require __DIR__ . '/contact-lib.php';

header('Location: ' . miel_handle(
    $_SERVER['REQUEST_METHOD'] ?? 'GET',
    $_POST,
    // -f : adresse d'expédition de l'enveloppe, pour que le mail passe les filtres (SPF)
    fn(string $to, string $subject, string $body, string $headers): bool
        => mail($to, $subject, $body, $headers, '-f' . MIEL_TO)
), true, 303);
