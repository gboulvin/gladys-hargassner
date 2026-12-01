# Hargassner

Suivez votre chaudière à granulés Hargassner en local depuis Gladys : températures, puissance, oxygène et défauts.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Hargassner** et cliquez sur **Installer**.
3. Attendez que le conteneur démarre : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration** et saisissez l'**adresse IP** du régulateur de la chaudière (réseau local, sans cloud). Le port telnet par défaut est 23. Utilisez **Tester la connexion** pour vérifier, puis enregistrez. Format géré : Nano-PK, firmware V14_1HAR_q1 (d'autres firmwares peuvent donner des valeurs erronées).

## Utilisation

L'intégration crée un appareil, **Hargassner pellet boiler**, avec les températures chaudière, retour, fumées et extérieure, la puissance, l'oxygène et le code de défaut. Les valeurs sont lues toutes les 5 minutes par défaut (réglable, 1 minute minimum). La chaudière est en lecture seule.

## Scènes et tableaux de bord

**Déclencheurs :** _Défaut chaudière_ (variable `fault_code`), _Défaut chaudière résolu_, _Chaudière injoignable_. **Action :** _Rafraîchir la chaudière_ (sorties `boiler_temperature`, `power`, `has_fault`). **Widget :** _État de la chaudière_ avec températures en direct, puissance, connexion, défaut et bouton de rafraîchissement.

## Aide

Une question ou un problème ? Posez-la sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-hargassner/issues).
