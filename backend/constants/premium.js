// Interrupteur de l'offre payante.
// false : aucun concours n'est bloqué, quel que soit le nombre d'équipes (offre payante en pause).
// true  : au-delà de PREMIUM_MAX_FREE_PLAYERS équipes, le concours doit être premium (payé via Stripe).
const PREMIUM_ENABLED = false;

// Nombre maximum d'équipes pour un concours gratuit
const PREMIUM_MAX_FREE_PLAYERS = 11;

// Renvoie true si le lancement du concours doit être bloqué parce qu'il n'est pas payé
const needsPremium = (nbPlayers, tournament) =>
  PREMIUM_ENABLED &&
  nbPlayers > PREMIUM_MAX_FREE_PLAYERS &&
  tournament.premium == 0;

module.exports = { PREMIUM_ENABLED, PREMIUM_MAX_FREE_PLAYERS, needsPremium };
